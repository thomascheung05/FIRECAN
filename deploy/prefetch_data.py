# Downloads FIRECAN's fire and watershed data at Docker build time so it ships inside the image.
# Fails the build if the data can't be fetched, rather than producing an image that can't serve fires.
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'app'))

import firecan_main                                     # importing it downloads and prepares the watershed data
from firecan_fx import fx_get_fire_data, fx_fire_files_ready

fx_get_fire_data(firecan_main.DOWNLOAD_FROM_GIT)
if not fx_fire_files_ready():
    sys.exit('Fire data is missing or incomplete after download')
print('Fire and watershed data ready')
