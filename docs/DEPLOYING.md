# Deploying FIRECAN

FIRECAN runs on Google Cloud in the `firecan-tactico` project:

| What | Where |
|---|---|
| The app | Cloud Run service `firecan`, region `northamerica-northeast1` (Montreal) |
| Direct URL | https://firecan-768349160771.northamerica-northeast1.run.app |
| Public URL | https://firecan.ca (Firebase Hosting, forwards every request to Cloud Run) |
| Firebase URL | https://firecan-tactico.web.app (same as firecan.ca) |

Deploys happen automatically from the `prod` branch. You don't need gcloud, Docker or any Google login to release.

---

## Releasing a change

1. Get the change into `master` the usual way (pull request, review, merge).
2. Open a pull request from `master` into `prod`:
   **Pull requests → New pull request → base: `prod`, compare: `master` → Create pull request**
3. Merge it. That's the release.
4. Watch it in the **Actions** tab → **Deploy to Google Cloud**. A deploy takes about 5–6 minutes:

   | Step | What it does | Time |
   |---|---|---|
   | Build and deploy to Cloud Run | Builds the image in Cloud Build (with the fire data baked in), then starts it on Cloud Run | ~5 min |
   | Deploy Firebase Hosting | Updates the firecan.ca forwarding rules from `firebase.json` | ~30 s |
   | Check the live site | Confirms the app answers and its fire data is loaded | a few s |

5. When the run shows a green tick, the new version is live on all three URLs.

If a run fails, **the version that was live keeps running**. Nothing is half-deployed: Cloud Run only switches traffic to a new version once it has started successfully.

You can also re-run the last release without a new commit: **Actions → Deploy to Google Cloud → Run workflow → Branch: prod**.

### What triggers a deploy
- Any push to `prod`, including merging a pull request into it.
- The **Run workflow** button, on `prod` only.

Pushes to `master` or any other branch never deploy. Google rejects sign-ins from every branch except `prod`.

---

## Rolling back

**Option A: revert on `prod` (recommended).** On GitHub, open the release pull request that caused the problem and click **Revert**, then merge the revert pull request. That deploys the previous code through the normal pipeline, and `prod` stays an accurate record of what's live.

**Option B: switch Cloud Run back instantly.** This is quicker, but `prod` no longer matches what's live until the next deploy. It needs gcloud and access to the project:

```powershell
gcloud run revisions list --service firecan --region northamerica-northeast1 --project firecan-tactico
gcloud run services update-traffic firecan --region northamerica-northeast1 --project firecan-tactico --to-revisions REVISION_NAME=100
```

The next deploy from `prod` moves traffic to the new version again.

---

## Deploying by hand

This is useful for testing a branch before it goes through `prod`. It needs the [gcloud CLI](https://cloud.google.com/sdk/docs/install) and Owner or Editor access to `firecan-tactico`.

```powershell
gcloud auth login
.\deploy\deploy-gcp.ps1 -Project firecan-tactico
```

This deploys **whatever is in your working folder**, including uncommitted changes, straight to the live site. The image tag then ends in `-dirty-<time>` so you can tell. The next deploy from `prod` replaces it.

If you changed `firebase.json`, also run `firebase deploy --only hosting` (after `firebase login`).

---

## How it's set up

### The pieces

| File | Role |
|---|---|
| `.github/workflows/deploy.yml` | The GitHub Actions workflow that runs on pushes to `prod` |
| `deploy/deploy-gcp.ps1` | Builds the image and deploys it to Cloud Run. Used by the workflow and for deploying by hand |
| `Dockerfile` | The image. It downloads the fire and watershed data during the build (`deploy/prefetch_data.py`) |
| `gunicorn.conf.py` | Server settings. In the image it loads the fire data before accepting traffic (`FIRECAN_LOAD_BEFORE_SERVING=1`) |
| `firebase.json`, `.firebaserc` | Firebase Hosting: forward everything on firecan.ca to the Cloud Run service |

### How GitHub signs in to Google

There are **no keys, passwords or secrets** stored in GitHub. The workflow uses Workload Identity Federation:

1. GitHub gives the workflow a short-lived signed token saying which repository and branch it's running for.
2. Google checks that token against the provider `github/firecan-prod` in `firecan-tactico`. It only accepts tokens where:
   - the repository ID is `1054435319` (thomascheung05/FIRECAN),
   - the owner ID is `136622976` (thomascheung05),
   - the branch is `refs/heads/prod`.

   IDs are used rather than names, so a renamed or re-created repository can't impersonate this one.
3. Google then lets the workflow act as the service account `github-deployer@firecan-tactico.iam.gserviceaccount.com` for that run only.

### What the deploy account can do

`github-deployer` can only build and deploy FIRECAN:

| Role | Why |
|---|---|
| Cloud Build Editor | Start image builds |
| Cloud Run Admin | Deploy new versions and keep the service public |
| Service Account User (on the default compute account only) | Run builds and the service as that account |
| Storage Admin (on the `firecan-tactico_cloudbuild` bucket only) | Upload the source code for the build |
| Artifact Registry Reader | Check the image repository exists |
| Firebase Hosting Admin | Update the firecan.ca forwarding rules |
| Logging Viewer, Service Usage Consumer | Required to use the APIs above |

It can't read or change anything else in the project, and it can't create keys for itself.

---

## Current Cloud Run settings

These are set in `deploy/deploy-gcp.ps1` and applied on every deploy. Change them there, not in the Cloud console, or the next deploy will undo your change.

| Setting | Value | Effect |
|---|---|---|
| Memory / CPU | 4 GiB / 2 CPU | The app uses about 1 GiB once loaded |
| Min instances | 0 | Costs nothing when idle. The first visit after a quiet spell waits about 6 seconds while it starts |
| Max instances | 3 | At most 3 copies run at once |
| Concurrency | 8 | Requests each copy handles at the same time |
| Request timeout | 300 s | Cloud Run's limit. Through firecan.ca, Firebase Hosting allows at most 60 s |

### Known limits
- **Response size:** Cloud Run caps a single response at 32 MiB, so very large GeoJSON or GPKG exports can fail. CSV, or a narrower filter, works.
- **60 s through firecan.ca:** a search slower than 60 seconds times out on firecan.ca, but still works on the direct Cloud Run URL.

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| Workflow fails at **google-github-actions/auth** with `unauthorized_client` or `attribute condition` | The run wasn't on `prod` (for example, someone used Run workflow on another branch). Run it on `prod`. |
| Workflow fails at **Build and deploy** with `Cloud Build finished with status FAILURE` | The image build failed. Open the **Build log** link printed in the step. The most common cause is that the fire data download from the GitHub release failed; re-run the workflow. |
| Build fails with a permission error on the bucket | The `firecan-tactico_cloudbuild` bucket was deleted or re-created. Re-grant `github-deployer` **Storage Admin** on it. |
| **Check the live site** step fails, but the deploy succeeded | The new version started but the fire data didn't load. Check Cloud Run → `firecan` → Logs for `Could Not Get Fire Data`. Traffic is already on the new version, so roll back (see above). |
| firecan.ca shows the old site | DNS still points at the old server. firecan.ca's A record should be `199.36.158.100`, and www's CNAME should be `firecan-tactico.web.app` (GoDaddy). |
| `deploy-gcp.ps1` by hand fails with `Reauthentication failed` | Your gcloud login expired. Run `gcloud auth login`. |

---

## Costs

Everything is billed to the **Tactico Billing** account through the `firecan-tactico` project.
- **Cloud Run:** charged only while handling requests (min instances is 0). Idle cost is close to zero.
- **Cloud Build:** about 5 build-minutes per deploy.
- **Artifact Registry:** about 4 GB per stored image. Old images aren't deleted automatically. Delete old tags under Artifact Registry → `cloud-run-source-deploy` → `firecan` if storage grows.
- **Firebase Hosting:** a free transfer allowance, then about $0.15 per GB (see Firebase pricing). A typical search returns about 8 MB, so heavy use shows up here first.
