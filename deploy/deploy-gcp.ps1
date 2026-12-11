# Builds FIRECAN with Cloud Build and deploys it to Cloud Run.
# Usage (from the repo root):  .\deploy\deploy-gcp.ps1 -Project my-gcp-project [-Region northamerica-northeast1] [-Service firecan]
# Needs the gcloud CLI, signed in with:  gcloud auth login
#
# Builds and deploys in two steps (gcloud builds submit, then gcloud run deploy --image) rather than
# gcloud run deploy --source: on new projects the one-step route fails with a misleading PERMISSION_DENIED.
param(
    [Parameter(Mandatory = $true)][string]$Project,
    [string]$Region = 'northamerica-northeast1',     # Montreal
    [string]$Service = 'firecan'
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
Invoke-Gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# Docker image repository, created on the first deploy
& gcloud artifacts repositories describe $repo --location $Region --project $Project *> $null
if ($LASTEXITCODE -ne 0) {
    Invoke-Gcloud artifacts repositories create $repo --repository-format docker --location $Region --project $Project
}

# The build downloads ~1.7 GB of fire data into the image, so allow up to an hour and use a faster machine
Invoke-Gcloud builds submit --project $Project --region $Region --tag $image --timeout 3600 --machine-type e2-highcpu-8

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
