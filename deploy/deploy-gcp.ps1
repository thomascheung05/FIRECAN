# Builds FIRECAN with Cloud Build and deploys it to Cloud Run.
# Usage (from the repo root):  .\deploy\deploy-gcp.ps1 -Project my-gcp-project [-Region northamerica-northeast1] [-Service firecan]
# Needs the gcloud CLI, signed in with:  gcloud auth login
# GitHub Actions runs this too on every push to the prod branch (.github/workflows/deploy.yml), with -SkipSetup
#
# Builds and deploys in two steps (gcloud builds submit, then gcloud run deploy --image) rather than
# gcloud run deploy --source: on new projects the one-step route fails with a misleading PERMISSION_DENIED.
param(
    [Parameter(Mandatory = $true)][string]$Project,
    [string]$Region = 'northamerica-northeast1',     # Montreal
    [string]$Service = 'firecan',
    [switch]$SkipSetup                               # skip enabling APIs (already done; the CI deploy account isn't allowed to)
)
$ErrorActionPreference = 'Stop'

function Invoke-Gcloud {
    & gcloud @args
    if ($LASTEXITCODE -ne 0) { throw "gcloud $($args[0]) $($args[1]) failed (exit $LASTEXITCODE)" }
}

$repo = 'cloud-run-source-deploy'
$tag = (git rev-parse --short HEAD)
if (git status --porcelain) { $tag = "$tag-dirty-$(Get-Date -Format yyyyMMddHHmmss)" }
$image = "$Region-docker.pkg.dev/$Project/$repo/${Service}:$tag"

Invoke-Gcloud config set project $Project
if (-not $SkipSetup) {
    Invoke-Gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
}

# Docker image repository, created on the first deploy
& gcloud artifacts repositories describe $repo --location $Region --project $Project *> $null
if ($LASTEXITCODE -ne 0) {
    Invoke-Gcloud artifacts repositories create $repo --repository-format docker --location $Region --project $Project
}

# The build downloads ~1.7 GB of fire data into the image, so allow up to an hour and use a faster machine
# Naming the upload bucket explicitly avoids a project-wide bucket check the CI deploy account isn't allowed to make.
$buildArgs = @('builds', 'submit', '--project', $Project, '--region', $Region, '--tag', $image, '--timeout', '3600',
    '--machine-type', 'e2-highcpu-8', '--gcs-source-staging-dir', "gs://${Project}_cloudbuild/source")
if ($env:GITHUB_ACTIONS -ne 'true') {
    Invoke-Gcloud @buildArgs                         # streams the build log
}
else {
    # The CI deploy account can't read Cloud Build's default log bucket, which gcloud needs to stream the log,
    # so start the build without waiting and poll its status instead (the log stays one click away in the console)
    $buildId = & gcloud @buildArgs --async --format 'value(id)'
    if ($LASTEXITCODE -ne 0 -or -not $buildId) { throw 'gcloud builds submit failed' }
    Write-Host "Build log: https://console.cloud.google.com/cloud-build/builds;region=$Region/$buildId`?project=$Project"
    do {
        Start-Sleep -Seconds 15
        $status = & gcloud builds describe $buildId --project $Project --region $Region --format 'value(status)'
        Write-Host "$(Get-Date -Format HH:mm:ss) build $status"
    } while ($status -in 'QUEUED', 'PENDING', 'WORKING')
    if ($status -ne 'SUCCESS') { throw "Cloud Build finished with status $status" }
}

Invoke-Gcloud run deploy $Service `
    --project $Project `
    --region $Region `
    --image $image `
    --allow-unauthenticated `
    --memory 4Gi `
    --cpu 2 `
    --timeout 300 `
    --concurrency 8 `
    --min-instances 0 `
    --max-instances 3 `
    --cpu-boost
