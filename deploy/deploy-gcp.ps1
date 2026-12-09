# Builds FIRECAN with Cloud Build and deploys it to Cloud Run.
# Usage (from the repo root):  .\deploy\deploy-gcp.ps1 -Project my-gcp-project [-Region northamerica-northeast1] [-Service firecan]
# Needs the gcloud CLI, signed in with:  gcloud auth login
param(
    [Parameter(Mandatory = $true)][string]$Project,
    [string]$Region = 'northamerica-northeast1',     # Montreal
    [string]$Service = 'firecan'
)
$ErrorActionPreference = 'Stop'

gcloud config set project $Project
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# The build downloads ~1.7 GB of fire data into the image, give it more than the default 10 minutes
gcloud config set builds/timeout 3600

gcloud run deploy $Service `
    --source . `
    --region $Region `
    --allow-unauthenticated `
    --memory 4Gi `
    --cpu 2 `
    --timeout 300 `
    --concurrency 8 `
    --min-instances 0 `
    --max-instances 3 `
    --cpu-boost
