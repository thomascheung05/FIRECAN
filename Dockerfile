# Container image for running FIRECAN on Google Cloud Run (or any Docker host).
# The fire and watershed data (~1.7 GB) is downloaded at build time and baked into the image:
# Cloud Run's disk is in memory, so downloading it at startup would eat RAM and make every cold start slow.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /srv/firecan

COPY requirements.txt ./
RUN pip install -r requirements.txt

# Run as a non-root user; the data is written by that user at build time so no extra chown layer copies 1.7 GB
RUN useradd --uid 10001 --no-create-home firecan && chown firecan /srv/firecan
USER firecan

# Download the data in its own layer. It only reruns when app/ or the prefetch script changes,
# so front end (static/) and server config changes don't re-download 1.7 GB
COPY --chown=firecan app/ app/
COPY --chown=firecan deploy/prefetch_data.py deploy/
RUN mkdir static && python deploy/prefetch_data.py

COPY --chown=firecan static/ static/
COPY --chown=firecan gunicorn.conf.py ./

# Cloud Run sends traffic to $PORT (8080 by default); gunicorn.conf.py reads HOST and PORT.
# HOME points somewhere writable for Gunicorn's control socket (the firecan user has no home directory)
# FIRECAN_LOAD_BEFORE_SERVING makes Gunicorn load the fire data before it opens the port (see gunicorn.conf.py)
ENV HOME=/tmp \
    FIRECAN_LOAD_BEFORE_SERVING=1 \
    HOST=0.0.0.0 \
    PORT=8080
EXPOSE 8080

CMD ["gunicorn", "firecan_main:app"]
