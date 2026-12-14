# Gunicorn settings for FIRECAN. Run from the repo root with:  gunicorn firecan_main:app
# Any setting here can be overridden on the command line, e.g.  gunicorn -b 0.0.0.0:8000 -w 2 firecan_main:app
from pathlib import Path
import os
import sys

# The app logs with print(), flush each line so output shows up live and isn't duplicated into every forked worker
sys.stdout.reconfigure(line_buffering=True)

pythonpath = str(Path(__file__).resolve().parent / 'app')     # firecan_main imports firecan_fx as a top level module
# Defaults to the same local address as the dev server; the Docker image sets HOST=0.0.0.0 and Cloud Run sets PORT
bind = f"{os.environ.get('HOST', '127.0.0.1')}:{os.environ.get('PORT', '5050')}"

# Each worker keeps its own copy of the fire data in memory, so scale with threads first and add workers only if there's RAM for it
workers = 1
worker_class = 'gthread'
threads = 8
max_requests = 1000             # restart the worker now and then, memory slowly creeps up after big queries (heap fragmentation)
max_requests_jitter = 50
timeout = 120                   # large exports read full detail geometry from disk and can take a while

# Load the app (and the watershed data) once in the master before forking, so workers don't all download it on first run
preload_app = True


# FIRECAN_LOAD_BEFORE_SERVING=1 (set in the Docker image) loads the fire data in the master before Gunicorn starts listening.
# On Cloud Run that matters: the instance gets full CPU until it opens its port, but almost none between requests after that,
# so loading in the background once traffic is accepted can take minutes. Workers inherit the loaded data through the fork.
LOAD_BEFORE_SERVING = os.environ.get('FIRECAN_LOAD_BEFORE_SERVING') == '1'


def on_starting(server):
    # Runs in the master after the app is preloaded and before any socket is opened
    if LOAD_BEFORE_SERVING:
        import firecan_main
        firecan_main.prepare_fire_data()


def post_fork(server, worker):
    # Threads don't survive the fork, so each worker starts its own fire data loader (downloads are shared through a file lock),
    # unless the master already loaded the data before forking
    import firecan_main
    if firecan_main.fire_data_status["state"] != "ready":
        firecan_main.start_fire_data_loading()
