# FIRECAN

Fire polygon opacity so user can see their site underneath it

FIRECAN is a web-based mapping application that enables users to filter and visualize historical forest fire data across Canada. It processes and serves fire data from Donnees Quebec and the Canadian Wildland Fire Information System (CWFIS), allowing for dynamic exploration on an interactive map.

The backend is built with Python using Flask and GeoPandas for data processing, while the frontend uses Leaflet.js to render geographic data and provide an interactive user experience. 

## Features

*   **Interactive Map**: A full-window map with a collapsible floating filter panel and multiple base layers (e.g., Esri Imagery, OpenStreetMap).
*   **Comprehensive Filtering**:
    *   Filter fires by province or select all.
    *   Specify a date range (minimum/maximum year).
    *   Filter by fire size in hectares (min/max).
    *   Isolate fires within a specific radius of a coordinate point.
    *   Select fires contained within a specific Quebec watershed.
    *   Upload your own GeoJSON boundary to select fires that overlap or touch it.
*   **Polygon Resolution Tuning**: Adjust the polygon tolerance to increase polygon resolution and gain more detail.
*   **Data Export**: Download your filtered dataset in various formats, including GeoJSON, CSV, and GPKG.
*   **Watershed Explorer**: An interactive map tool to find and select Quebec watersheds for filtering.
*   **Custom Polygon Filtering**: Upload a custom polygon to filter by. 

### Examples

![Filtering by province, year and fire size](static/img/screenshots/screenshot1.png)
*Filtering by province, year and fire size*

![Polygon detail at tolerance = 0](static/img/screenshots/screenshot2.png) ![Polygon detail at tolerance = 1](static/img/screenshots/screenshot3.png)
*A polygon's detail when tolerance = 0 vs tolerance = 1*

![Filtering by radius around a location](static/img/screenshots/screenshot4.png)
*Filtering by radius around a location*

![Filtering by watershed](static/img/screenshots/screenshot5.png)
*Filtering by watershed*

![Filtering by custom GeoJSON](static/img/screenshots/screenshot6.png)
*Filtering by custom GeoJSON*

<br>
<br>

# Data Sources

FIRECAN utilizes publicly available data from the following sources:

*   **Quebec Fires**: [Données Québec - Feux de forêt](https://www.donneesquebec.ca/recherche/dataset/feux-de-foret)
*   **Watersheds**: [Esri Canada Education and Research](https://hub.arcgis.com/maps/12b6e33d5a754c92b97ae5d0fed6940a/about)
*   **All Other Provinces**: [Canadian Wildland Fire Information System (CWFIS)](https://cwfis.cfs.nrcan.gc.ca/datamart)

<br>
<br>


# FIRECAN Very In Depth Install Guide

## Step 0: Support
If anything in this guide is unclear or something is not working or something goes wrong. PLEASE contact me here: thomascheung48@gmail.com
I really want YOU to use FIRECAN, so if anything goes wrong don't hesitate to reach out. I would rather spend 10 hours helping you run the software then not have the software run.
Thanks! -Tom

## Step 1: Installing Python 
- There are many tutorials on how to install python, whichever one works.
	* [Windows Python Install](https://www.youtube.com/watch?v=C3bOxcILGu4) 
	* [Mac Python Install](https://www.youtube.com/watch?v=VJjeMdl6yWA)
- If on PC make sure to check the "ADD TO PATH" box during the install wizard
- If on MAC run "python3" instead of "python" in your terminal to run python
- After python is installed, ignore all the files it downloaded and instead open your Terminal (Mac) or Command Prompt (Windows)
- Type in "Python3 --version" (Mac) or "Python --version" (Windows)
- If it prints out your python version you're all set!
``` bash
tom@thomass-MacBook-Pro ~ % python3 --version
Python 3.14.7
```

## Step 2: Download the scripts
1) Go to the Git Hub (https://github.com/thomascheung05/FIRECAN)
2) In the toolbar on the right, click on "releases"
	![[firecanreleasesss.png|281]]
3) Under FIRECAN_betaV1 click on "Source Code (zip)" and it will download automatically
	![[firecanreleasesdownloadzipss.png|293]]
4) No need to download any data from the Github, the script will do this for you

## Step 3: Running the code
- Unzip the "FIRECAN-beta.zip" and open the unzipped folder
### Mac:
1) Open your terminal
2) Type "bash " but do not press enter (ensure there is a space after "bash")
3) Drag and drop the "FIRECAN.sh" file into the terminal
4) Hit enter - This will run FIRECAN. The first run, it must download the data which can take up to 15 minutes for raw data, every subsequent run should only take 2 minutes to boot up. Once the app is booted it will automatically open your browser and it's ready to go
### Windows:
1) Windows does not have "bash" so we will have to run FIRECAN directly through python. This is the standard way to run a python script and also works on Mac if "bash"is not working 
2) In the "FIRECAN-beta" right click any file and click "properties"
3) Under the "General" Tab look for the row that says "Location:" the following text is the path to the "FIRECAN-beta" folder. It should look something like this: /c/Users/Tom/Downloads/FIRECAN-beta
4) Open cmd and run the following command "cd your/path/to/the/FIRECAN-betafolder". Now, you have the FIRECAN-beta folder open in your terminal
5) Run these commands (one at at time works best) to start FIRECAN. Refer back to step 5
#### First Time Setup
```bash
python -m venv .venv
 
source .venv/Scripts/activate 

python -m pip install requirements.txt 

python app/firecan_main.py
```
#### All Subsequent Runs After The First 
```bash
source .venv/Scripts/activate 

python app/firecan_main.py
```

## Configuration

### File Size Cap
Large map results and geometry exports have a 200 MB response limit. To adjust this, you can change the `MAX_SIZE_MB` variable at the top of the `app/firecan_main.py` file.

```python
# firecan_main.py
MAX_SIZE_MB = 200 # Change this value as needed
```

### Download Data from git
By default, the pre-processed data is downloaded from the FIRECAN github repository. If you want to download the unprocessed data, change `DOWNLOAD_FROM_GIT` to False.

```python
# firecan_main.py
DOWNLOAD_FROM_GIT = False
```











  

## Deploying to Google Cloud (Cloud Run)

FIRECAN ships with a `Dockerfile` that runs the app under Gunicorn on Cloud Run. The fire and watershed data (~1.7 GB) is downloaded while the image is built and baked into it, so new instances start serving in seconds instead of re-downloading the data.

Running locally is unchanged: `FIRECAN.sh` or `python app/firecan_main.py` still serve on http://127.0.0.1:5050.

### One-time setup
1. Install the [gcloud CLI](https://cloud.google.com/sdk/docs/install) and sign in: `gcloud auth login`
2. Have a GCP project with billing enabled

### Deploy
From the repo root in PowerShell:
```powershell
.\deploy\deploy-gcp.ps1 -Project your-project-id
```
This enables the Cloud Run, Cloud Build and Artifact Registry APIs, builds the image in Cloud Build, and deploys a public `firecan` service in `northamerica-northeast1` (4 GiB RAM, 2 CPU, scales to zero). Pass `-Region` or `-Service` to change those. The command prints the service URL when it finishes.

### Automatic deploys from the `prod` branch
Full guide (releasing, rolling back, how it's set up, troubleshooting): [docs/DEPLOYING.md](docs/DEPLOYING.md).

Every push to `prod` deploys automatically through GitHub Actions (`.github/workflows/deploy.yml`): it builds the image, deploys it to Cloud Run, updates Firebase Hosting and checks the site answers. To release, open a pull request from `master` into `prod` and merge it. Progress and logs are in the repo's **Actions** tab; a failed deploy leaves the previous version running.

GitHub signs in to Google with Workload Identity Federation, so there are no keys or secrets in the repo. Google only accepts this repository's `prod` branch, and only as the `github-deployer` service account, which can build and deploy FIRECAN and nothing else.

To roll back, revert the change on `prod`, or point Cloud Run at an earlier revision:
```powershell
gcloud run revisions list --service firecan --region northamerica-northeast1
gcloud run services update-traffic firecan --region northamerica-northeast1 --to-revisions REVISION_NAME=100
```

### firecan.ca (Firebase Hosting)
firecan.ca is served by Firebase Hosting, which forwards every request to the Cloud Run service (`firebase.json`). This is needed because Cloud Run's own custom-domain mapping isn't available in the Montreal region. Deploying a new image with `deploy-gcp.ps1` needs no Firebase step; only changes to `firebase.json` need:
```powershell
firebase deploy --only hosting
```
Firebase Hosting allows at most 60 seconds per request, so slower requests that work on the `run.app` URL can time out on firecan.ca.

### Test the container locally (optional, needs Docker)
```bash
docker build -t firecan:local .
docker run --rm -p 8080:8080 firecan:local
```
Then open http://localhost:8080.

### Cloud Run limits to know about
* Cloud Run caps a single HTTP response at 32 MiB, so GeoJSON/GPKG exports larger than that, which work locally (up to `MAX_SIZE_MB`), are likely to fail on Cloud Run. Narrow the filter or use CSV for big selections.
* With `--min-instances 0` the first request after idle waits for a cold start, about 6 seconds while the fire data loads into memory (the container loads it before accepting traffic, see `FIRECAN_LOAD_BEFORE_SERVING` in `gunicorn.conf.py`). Set `--min-instances 1` to avoid that, at the cost of paying for an always-on instance.
