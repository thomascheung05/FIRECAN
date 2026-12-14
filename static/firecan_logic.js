"use strict";

 var Esrimap = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { maxZoom: 18, attribution: 'Tiles © Esri', name: "Esrimap"  }
); 
var OpenStreetMap_Mapnik = L.tileLayer(
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "OpenStreetMap_Mapnik" }
); 
var OpenCycleMap = L.tileLayer(
  'https://tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "OpenCycleMap" }
); 
var Transport = L.tileLayer(
  'https://tile.thunderforest.com/transport/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "Transport" }
); 
var Landscape = L.tileLayer(
  'https://tile.thunderforest.com/landscape/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "Landscape" }
); 
var Outdoors = L.tileLayer(
  'https://tile.thunderforest.com/outdoors/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "Outdoors" }
); 
var SpinalMap = L.tileLayer(
  'https://tile.thunderforest.com/spinal-map/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "SpinalMap" }
); 
var TransportDark = L.tileLayer(
  'https://tile.thunderforest.com/transport-dark/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "TransportDark" }
); 
var Pioneer = L.tileLayer(
  'https://tile.thunderforest.com/pioneer/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "Pioneer" }
); 
var MobileAtlas = L.tileLayer(
  'https://tile.thunderforest.com/mobile-atlas/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "MobileAtlas" }
); 
var Neighbourhood = L.tileLayer(
  'https://tile.thunderforest.com/neighbourhood/{z}/{x}/{y}.png?apikey=17dc0c0df61f47d4b13d3520ec5b1557',
  { maxZoom: 19, attribution: '© OpenStreetMap contributors', name: "Neighbourhood" }
);
// Popular free base maps (no API key needed).
const esriTile = service => `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`;
const EsriTopo = L.tileLayer(esriTile('World_Topo_Map'), { maxZoom: 19, attribution: 'Tiles © Esri' });
const EsriStreets = L.tileLayer(esriTile('World_Street_Map'), { maxZoom: 19, attribution: 'Tiles © Esri' });
const EsriNatGeo = L.tileLayer(esriTile('NatGeo_World_Map'), { maxZoom: 16, attribution: 'Tiles © Esri, National Geographic' });
const EsriDarkGray = L.tileLayer(esriTile('Canvas/World_Dark_Gray_Base'), { maxZoom: 16, attribution: 'Tiles © Esri' });
const EsriLightGray = L.tileLayer(esriTile('Canvas/World_Light_Gray_Base'), { maxZoom: 16, attribution: 'Tiles © Esri' });
const OpenTopoMap = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)' });




const $ = id => document.getElementById(id);
// Listen before adding the tiles, including when imagery is already cached.
let startupFinished = false;
let startupTimer;
function finishMapStartup() {
  if (startupFinished) return;
  startupFinished = true;
  clearTimeout(startupTimer);
  Esrimap.off('load', finishMapStartup);
  requestAnimationFrame(() => {
    $('map').classList.add('map-ready');
    $('map').setAttribute('aria-busy', 'false');
    $('mapStartup').hidden = true;
  });
}
Esrimap.on('load', finishMapStartup);
const map = L.map('map', { center: [59, -105], zoom: 4, layers: [Esrimap], zoomControl: false, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 120 });
// Recheck after layout and whenever the container changes, including browser
// restoration and mobile viewport changes that do not fire a window resize.
let mapSizeFrame;
function syncMapSize() {
  cancelAnimationFrame(mapSizeFrame);
  mapSizeFrame = requestAnimationFrame(() => {
    map.invalidateSize({ pan: false, debounceMoveend: true });
  });
}
const mapSizeObserver = new ResizeObserver(syncMapSize);
mapSizeObserver.observe($('map'));
window.addEventListener('load', syncMapSize);
window.addEventListener('pageshow', syncMapSize);
syncMapSize();
// A slow tile service must not leave the map hidden indefinitely.
startupTimer = setTimeout(finishMapStartup, 4000);
L.control.zoom({ position: 'topright' }).addTo(map);
L.control.layers({
  'Satellite': Esrimap, 'Esri topographic': EsriTopo, 'Esri streets': EsriStreets,
  'National Geographic': EsriNatGeo, 'Esri dark gray': EsriDarkGray, 'Esri light gray': EsriLightGray,
  'OpenTopoMap': OpenTopoMap, 'OpenStreetMap': OpenStreetMap_Mapnik,
  'Cycle': OpenCycleMap, 'Transport': Transport, 'Landscape': Landscape,
  'Outdoors': Outdoors, 'Spinal': SpinalMap, 'Transport dark': TransportDark,
  'Pioneer': Pioneer, 'Mobile atlas': MobileAtlas, 'Neighbourhood': Neighbourhood,
}, null, { position: 'topright', collapsed: true }).addTo(map);
L.control.scale({ position: 'bottomright', imperial: false }).addTo(map);

let resultsLayer = null;
let boundaryLayer = null;
let polygonDocument = null;
let busy = false;
let watershedMap = null;
let watershedLayer = null;
let watershedLoading = false;

// The Explorer and Events sidebars share one slot: opening one closes the other.
const PANELS = {
  filter: { panel: 'filterPanel', toggle: 'filterToggle' },
  events: { panel: 'eventsPanel', toggle: 'eventsToggle' },
};
function showPanel(name) { // name = null closes every panel
  const active = document.activeElement;
  for (const [key, { panel, toggle }] of Object.entries(PANELS)) {
    const open = key === name;
    $(panel).hidden = !open;
    $(toggle).setAttribute('aria-expanded', String(open));
    if (!open && $(panel).contains(active)) $(toggle).focus();
  }
  map.invalidateSize();
}
const anyPanelOpen = () => Object.values(PANELS).some(({ panel }) => !$(panel).hidden);
for (const [name, { panel, toggle }] of Object.entries(PANELS)) {
  $(toggle).addEventListener('click', () => showPanel($(panel).hidden ? name : null));
}
$('collapseFilters').addEventListener('click', () => showPanel(null));
$('collapseEvents').addEventListener('click', () => showPanel(null));

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
}
$('aboutButton').addEventListener('click', () => {
  // Size the box to the text plus the "Examples" heading, then reveal the screenshots so they scroll within that size.
  const dialog = $('aboutDialog'), shots = dialog.querySelectorAll('#aboutScreenshots .shot');
  dialog.style.height = '';
  shots.forEach(s => { s.hidden = true; });
  dialog.showModal();
  dialog.style.height = `${dialog.offsetHeight}px`;
  shots.forEach(s => { s.hidden = false; });
  dialog.scrollTop = 0;
});
$('saveButton').addEventListener('click', () => {
  if (busy) return;
  $('downloadStatus').textContent = '';
  $('downloadError').hidden = true;
  $('downloadDialog').showModal();
});

function showError(message, target = 'errorMessage') {
  $(target).textContent = message;
  $(target).hidden = false;
}
// Fire queries stay disabled until the server has the fire data on disk.
let fireDataReady = false;
function setBusy(active, message = 'Loading fires…') {
  busy = active;
  $('loadingMessage').hidden = !active;
  $('loadingText').textContent = message;
  $('filterPanel').setAttribute('aria-busy', String(active));
  for (const id of ['polygonFile', 'removePolygon', 'clearFilters']) $(id).disabled = active;
  for (const id of ['filterButton', 'saveButton', 'downloadButton']) $(id).disabled = active || !fireDataReady;
}
let dataStatusTimer;
function showDataStatus(message, { spinner = false, error = false, dismissable = false } = {}) {
  clearTimeout(dataStatusTimer);
  $('dataStatusText').textContent = message;
  $('dataStatusSpinner').hidden = !spinner;
  $('dataStatusClose').hidden = !dismissable;
  $('dataStatus').classList.toggle('is-error', error);
  $('dataStatus').hidden = false;
}
$('dataStatusClose').addEventListener('click', () => { $('dataStatus').hidden = true; });
async function watchFireData(sawDownload = false) {
  let state = 'checking';
  try { state = (await (await fetch('/data_status')).json()).state; } catch { /* Server busy or restarting; check again. */ }
  if (state === 'ready') {
    fireDataReady = true;
    setBusy(busy);
    if (sawDownload) {
      showDataStatus('Fire data is ready. You can now filter and export fires.', { dismissable: true });
      dataStatusTimer = setTimeout(() => { $('dataStatus').hidden = true; }, 10000);
    }
    return;
  }
  if (state === 'error') {
    showDataStatus("Couldn't download the fire data. Check the terminal for details and restart the app.", { error: true });
    return;
  }
  if (state === 'downloading') {
    sawDownload = true;
    showDataStatus('Downloading and processing fire data. On first run this can take up to 15 minutes; filtering unlocks when it finishes.', { spinner: true });
  }
  setTimeout(() => watchFireData(sawDownload), 5000);
}
setBusy(false);
watchFireData();
function collectFilters() {
  const fields = {
    min_year: 'minYear', max_year: 'maxYear', min_size: 'minSize', max_size: 'maxSize',
    distance_coords: 'distanceCoords', distance_radius: 'distanceRadius',
    watershed_name: 'watershedName', polygon_tol: 'polygonTol',
  };
  const filters = Object.fromEntries(Object.entries(fields).map(([key, id]) => [key, $(id).value.trim()]));
  filters.provinces = Array.from(document.querySelectorAll('#provincecheckboxes input:checked'), input => input.value);
  if (polygonDocument !== null) filters.polygon_geojson = polygonDocument;
  return filters;
}
// True when the user has narrowed the search in some way. "All provinces" and the
// display tolerance don't count as filters.
function hasActiveFilter(filters) {
  const provinceFilter = filters.provinces.some(value => value !== 'ALL');
  const textFilter = ['min_year', 'max_year', 'min_size', 'max_size', 'distance_coords', 'distance_radius', 'watershed_name']
    .some(key => filters[key] !== '');
  return provinceFilter || textFilter || 'polygon_geojson' in filters;
}
async function postJSON(url, body) {
  const response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!response.ok) {
    let message = `Request failed (${response.status}). Please try again.`;
    try { message = (await response.json()).error || message; } catch { /* Non-JSON server response. */ }
    throw new Error(message);
  }
  return response;
}
function popupDetails(properties) {
  const content = document.createElement('div');
  const heading = document.createElement('h3');
  heading.textContent = 'Fire details';
  content.appendChild(heading);
  for (const [label, key] of [['Year', 'fire_year'], ['Area (ha)', 'fire_size'], ['Source', 'data_source'], ['Acquisition', 'data_aquisition']]) {
    const row = document.createElement('div');
    row.textContent = `${label}: ${properties[key] ?? 'Unavailable'}`;
    content.appendChild(row);
  }
  return content;
}
// Fire styling: bright outline so even tiny perimeters read as a glowing speck.
const FIRE_STYLE = { color: '#ffa552', weight: 1, fillColor: '#7a1410', fillOpacity: .8 };
// Fires whose on-screen footprint is smaller than this (px) also get a dot at their centre.
const MIN_FIRE_PX = 6;
const fireDotRenderer = L.canvas({ padding: .5 });
let refreshFireDots = null;
let currentFireLayer = null;

// Fire opacity slider (0-100%) scales the default fire style; 100% matches FIRE_STYLE.
function fireOpacity() { return Number($('fireOpacity').value) / 100; }
function applyFireOpacity() {
  const scale = fireOpacity();
  $('fireOpacityValue').textContent = `${Math.round(scale * 100)}%`;
  if (!currentFireLayer) return;
  currentFireLayer.polygons.setStyle({ opacity: scale, fillOpacity: FIRE_STYLE.fillOpacity * scale });
  for (const { dot } of currentFireLayer.entries) dot.setStyle({ opacity: scale, fillOpacity: .9 * scale });
}
$('fireOpacity').addEventListener('input', applyFireOpacity);

function buildFireLayer(fires, style = FIRE_STYLE) {
  const polygons = L.geoJSON(fires, {
    style,
    onEachFeature: (feature, layer) => layer.bindPopup(popupDetails(feature.properties || {})),
  });
  const dots = L.layerGroup();
  const entries = [];
  polygons.eachLayer(layer => {
    const bounds = typeof layer.getBounds === 'function' ? layer.getBounds() : null;
    if (!bounds || !bounds.isValid()) return;
    const dot = L.circleMarker(bounds.getCenter(), { ...style, renderer: fireDotRenderer, radius: 4, weight: 1.5, fillOpacity: .9 });
    dot.bindPopup(popupDetails(layer.feature.properties || {}));
    entries.push({ bounds, dot });
  });
  const refresh = () => {
    for (const { bounds, dot } of entries) {
      const ne = map.latLngToLayerPoint(bounds.getNorthEast());
      const sw = map.latLngToLayerPoint(bounds.getSouthWest());
      const tiny = Math.max(Math.abs(ne.x - sw.x), Math.abs(ne.y - sw.y)) < MIN_FIRE_PX;
      if (tiny && !dots.hasLayer(dot)) dots.addLayer(dot);
      else if (!tiny && dots.hasLayer(dot)) dots.removeLayer(dot);
    }
  };
  return { layer: L.layerGroup([polygons, dots]), refresh, polygons, dots, entries };
}
async function loadFilteredData(event) {
  if (event) event.preventDefault();
  if (busy) return;
  $('errorMessage').hidden = true;
  const filters = collectFilters();
  if (!hasActiveFilter(filters)) {
    showError('Please select at least one filter.');
    return;
  }
  setBusy(true);
  try {
    const response = await postJSON('/fx_main', filters);
    const data = await response.json();
    // Build the replacement before removing existing results so failures preserve them.
    const fireLayer = buildFireLayer(data.fires);
    const layers = [fireLayer.layer];
    if (data.user_buffer) layers.push(L.geoJSON(data.user_buffer, { style: { color: '#c4e8d5', weight: 2, fillOpacity: .08 }, interactive: false }));
    if (data.user_point) layers.push(L.geoJSON(data.user_point, {
      pointToLayer: (feature, latlng) => L.marker(latlng, { icon: L.divIcon({ className: 'point-marker', iconSize: [12, 12] }) }),
    }));
    if (data.watershed_polygon) layers.push(L.geoJSON(data.watershed_polygon, { style: { color: '#a7bbeb', weight: 2, fillOpacity: .07 }, interactive: false }));
    const replacement = L.layerGroup(layers).addTo(map);
    if (resultsLayer) map.removeLayer(resultsLayer);
    resultsLayer = replacement;
    if (refreshFireDots) map.off('zoomend', refreshFireDots);
    refreshFireDots = fireLayer.refresh;
    currentFireLayer = fireLayer;
    applyFireOpacity();
    map.on('zoomend', refreshFireDots);
    refreshFireDots();
    if (boundaryLayer) boundaryLayer.bringToFront();
    const count = data.fires.features.length;
    $('foundMessage').textContent = `${count.toLocaleString()} ${count === 1 ? 'fire' : 'fires'} matched.`;
  } catch (error) {
    showError(error.message);
  } finally {
    setBusy(false);
  }
}
$('filterForm').addEventListener('submit', loadFilteredData);

// Checks an uploaded boundary file with the server and returns it with an (unadded) map preview.
async function readBoundaryFile(file) {
  if (!/\.(geojson|json)$/i.test(file.name)) throw new Error('Choose a .geojson or .json file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Boundary must be 10 MB or smaller.');
  let document;
  try { document = JSON.parse(await file.text()); } catch { throw new Error('Could not read the file. Choose valid GeoJSON.'); }
  const response = await postJSON('/validate_polygon', { polygon_geojson: document });
  const data = await response.json();
  const preview = L.geoJSON(data.geometry, { style: { color: '#72d5d9', weight: 2, fillOpacity: .06 }, interactive: false });
  const bounds = preview.getBounds();
  if (!bounds.isValid()) throw new Error('Boundary has no displayable geometry.');
  return { document, preview, bounds };
}
function fitBoundary(bounds) {
  map.fitBounds(bounds, { paddingTopLeft: [anyPanelOpen() ? Math.min(360, map.getSize().x / 2) : 20, 80], paddingBottomRight: [35, 35], maxZoom: 12 });
}
$('polygonFile').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file || busy) return;
  $('errorMessage').hidden = true;
  setBusy(true, 'Checking boundary…');
  try {
    const { document, preview, bounds } = await readBoundaryFile(file);
    preview.addTo(map);
    if (boundaryLayer) map.removeLayer(boundaryLayer);
    boundaryLayer = preview;
    polygonDocument = document;
    $('polygonStatus').textContent = `${file.name} · ready to filter.`;
    $('removePolygon').hidden = false;
    fitBoundary(bounds);
  } catch (error) {
    showError(error.message + (polygonDocument ? ' Previous boundary kept.' : ''));
  } finally {
    // Allow choosing the same file again, including after correcting it.
    $('polygonFile').value = '';
    setBusy(false);
  }
});
function removePolygon() {
  if (boundaryLayer) map.removeLayer(boundaryLayer);
  boundaryLayer = null;
  polygonDocument = null;
  $('polygonFile').value = '';
  $('polygonStatus').textContent = 'No boundary selected.';
  $('removePolygon').hidden = true;
}
$('removePolygon').addEventListener('click', () => {
  if (!busy) { removePolygon(); $('errorMessage').hidden = true; }
});
$('clearFilters').addEventListener('click', () => {
  if (busy) return;
  $('filterForm').reset();
  removePolygon();
  $('downloadFormat').value = 'csv';
  $('errorMessage').hidden = true;
  if (resultsLayer) map.removeLayer(resultsLayer);
  resultsLayer = null;
  if (refreshFireDots) map.off('zoomend', refreshFireDots);
  refreshFireDots = null;
  currentFireLayer = null;
  applyFireOpacity();
  $('foundMessage').textContent = 'Set filters to explore fires.';
});
$('provincecheckboxes').addEventListener('change', event => {
  const all = $('ALLcheckbox');
  const provinces = Array.from(document.querySelectorAll('#provincecheckboxes input:not(#ALLcheckbox)'));
  if (event.target === all && all.checked) provinces.forEach(input => { input.checked = false; });
  else if (event.target.checked) all.checked = false;
  if (!provinces.some(input => input.checked)) all.checked = true;
});

$('downloadButton').addEventListener('click', async () => {
  if (busy || !$('filterForm').reportValidity()) return;
  $('downloadError').hidden = true;
  $('errorMessage').hidden = true;
  $('downloadStatus').textContent = 'Preparing your download…';
  setBusy(true, 'Preparing download…');
  try {
    const format = $('downloadFormat').value;
    const response = await postJSON('/fx_main', { ...collectFilters(), download: 1, downloadFormat: format });
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match ? match[1] : `firecan_filtered_data.${format === 'json' ? 'geojson' : format}`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('downloadStatus').textContent = 'Download ready.';
  } catch (error) {
    $('downloadStatus').textContent = '';
    showError(error.message, 'downloadError');
    showError(error.message);
  } finally {
    setBusy(false);
  }
});

// Which field "Use watershed" fills, and which panel to return to.
let watershedTarget = { input: 'watershedName', panel: 'filter' };
async function openWatershedExplorer(target) {
  watershedTarget = target;
  $('watershedDialog').showModal();
  if (watershedLayer) {
    requestAnimationFrame(() => watershedMap.invalidateSize());
    return;
  }
  if (watershedLoading) return;
  watershedLoading = true;
  $('watershedStatus').textContent = 'Loading watershed boundaries…';
  try {
    const response = await fetch('/static/watershed_data.geojson');
    if (!response.ok) throw new Error('Could not load watershed boundaries. Try again.');
    const data = await response.json();
    if (!watershedMap) {
      watershedMap = L.map('watershedMap', { center: [52.5, -69.8], zoom: 5 });
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: 'Tiles © Esri' }).addTo(watershedMap);
    }
    watershedLayer = L.geoJSON(data, {
      style: { color: '#a7bbeb', weight: 1, fillOpacity: .12 },
      onEachFeature: (feature, layer) => {
        const content = document.createElement('div');
        const name = feature.properties?.watershed_name || '';
        const heading = document.createElement('h3');
        heading.textContent = name;
        const button = document.createElement('button');
        button.textContent = 'Use watershed';
        button.type = 'button';
        button.addEventListener('click', () => {
          $(watershedTarget.input).value = name;
          $('watershedDialog').close();
          showPanel(watershedTarget.panel);
          $(watershedTarget.input).focus();
        });
        content.append(heading, button);
        layer.bindPopup(content);
      },
    }).addTo(watershedMap);
    watershedMap.invalidateSize();
    watershedMap.fitBounds(watershedLayer.getBounds());
    $('watershedStatus').textContent = '';
  } catch (error) {
    $('watershedStatus').textContent = error.message;
  } finally {
    watershedLoading = false;
  }
}
$('watershedExplorerButton').addEventListener('click', () => openWatershedExplorer({ input: 'watershedName', panel: 'filter' }));
$('eventWatershedButton').addEventListener('click', () => openWatershedExplorer({ input: 'eventWatershedName', panel: 'events' }));
map.on('click', event => {
  if (pickingSite) {
    setSite(event.latlng);
    setPickingSite(false);
    return;
  }
  const content = document.createElement('div');
  content.textContent = `${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`;
  L.popup().setLatLng(event.latlng).setContent(content).openOn(map);
});


// ---- Events panel ----------------------------------------------------------

// Site: typed as "lat, lng" or picked on the map; shown with a marker.
let siteMarker = null;
let pickingSite = false;
function parseLatLng(text) {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const [lat, lng] = [Number(match[1]), Number(match[2])];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? L.latLng(lat, lng) : null;
}
function placeSiteMarker(latlng) {
  if (!latlng) {
    if (siteMarker) map.removeLayer(siteMarker);
    siteMarker = null;
    return;
  }
  if (siteMarker) siteMarker.setLatLng(latlng);
  else siteMarker = L.marker(latlng, { icon: L.divIcon({ className: 'site-marker', iconSize: [14, 14] }), interactive: false }).addTo(map);
}
function setSite(latlng) {
  $('eventSiteCoords').value = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
  $('eventSiteCoords').removeAttribute('aria-invalid');
  placeSiteMarker(latlng);
}
function setPickingSite(active) {
  pickingSite = active;
  $('eventPickSite').setAttribute('aria-pressed', String(active));
  $('eventPickSite').textContent = active ? 'Click the map… (Esc to cancel)' : 'Pick site on map';
  map.getContainer().classList.toggle('picking-site', active);
}
$('eventPickSite').addEventListener('click', () => setPickingSite(!pickingSite));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && pickingSite) setPickingSite(false); });
$('eventSiteCoords').addEventListener('change', () => {
  const text = $('eventSiteCoords').value.trim();
  const latlng = parseLatLng(text);
  if (text && !latlng) $('eventSiteCoords').setAttribute('aria-invalid', 'true');
  else $('eventSiteCoords').removeAttribute('aria-invalid');
  placeSiteMarker(latlng);
});

// Filter type: show only the inputs for the chosen filter.
function selectedEventFilter() { return document.querySelector('input[name="eventFilter"]:checked').value; }
for (const radio of document.querySelectorAll('input[name="eventFilter"]')) {
  radio.addEventListener('change', () => {
    for (const section of document.querySelectorAll('.event-filter')) section.hidden = section.dataset.filter !== selectedEventFilter();
  });
}

// Custom polygon for events.
let eventPolygonDocument = null;
let eventBoundaryLayer = null;
$('eventPolygonFile').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  $('eventsError').hidden = true;
  $('eventPolygonFile').disabled = true;
  $('eventPolygonStatus').textContent = 'Checking boundary…';
  try {
    const { document, preview, bounds } = await readBoundaryFile(file);
    preview.addTo(map);
    if (eventBoundaryLayer) map.removeLayer(eventBoundaryLayer);
    eventBoundaryLayer = preview;
    eventPolygonDocument = document;
    $('eventPolygonStatus').textContent = `${file.name} · ready.`;
    $('eventRemovePolygon').hidden = false;
    fitBoundary(bounds);
  } catch (error) {
    $('eventPolygonStatus').textContent = eventPolygonDocument ? 'Previous boundary kept.' : 'No boundary selected.';
    showError(error.message, 'eventsError');
  } finally {
    $('eventPolygonFile').value = '';
    $('eventPolygonFile').disabled = false;
  }
});
$('eventRemovePolygon').addEventListener('click', () => {
  if (eventBoundaryLayer) map.removeLayer(eventBoundaryLayer);
  eventBoundaryLayer = null;
  eventPolygonDocument = null;
  $('eventPolygonStatus').textContent = 'No boundary selected.';
  $('eventRemovePolygon').hidden = true;
});

// Fire event rows: a year plus a colour. Each new row gets a colour no other row uses.
const EVENT_PALETTE = ['#FF5A36', '#3EC5FF', '#FFD23F', '#7CFF6B', '#FF4FD8', '#B28DFF', '#FF9F1C', '#2EF2C2', '#FF6B8B', '#F5F5F5'];
let eventRowCount = 0;
function hslToHex(h, s, l) {
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}
function nextEventColor() {
  const used = new Set(Array.from(document.querySelectorAll('#eventRows .event-swatch'), input => input.value.toUpperCase()));
  const free = EVENT_PALETTE.find(color => !used.has(color));
  if (free) return free;
  // Palette exhausted: step around the hue wheel by the golden angle.
  for (let i = 0; ; i++) {
    const color = hslToHex((i * 137.508) % 360, .85, .6);
    if (!used.has(color)) return color;
  }
}
function normalizeHex(text) {
  const match = text.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  const hex = match[1].length === 3 ? match[1].replace(/./g, c => c + c) : match[1];
  return `#${hex.toUpperCase()}`;
}
function updateEventRemoveButtons() {
  const buttons = document.querySelectorAll('#eventRows .event-remove');
  buttons.forEach(button => { button.hidden = buttons.length === 1; });
}
function addEventRow() {
  const row = $('eventRowTemplate').content.firstElementChild.cloneNode(true);
  const n = ++eventRowCount;
  const year = row.querySelector('.event-year');
  const swatch = row.querySelector('.event-swatch');
  const hex = row.querySelector('.event-hex');
  const [yearLabel, colorLabel] = row.querySelectorAll('label');
  year.id = `eventYear${n}`;
  hex.id = `eventHex${n}`;
  yearLabel.htmlFor = year.id;
  colorLabel.htmlFor = hex.id;
  const setColor = color => {
    swatch.value = color.toLowerCase();
    hex.value = color;
    hex.removeAttribute('aria-invalid');
    row.style.setProperty('--event-color', color);
    recolorEventYear(row.querySelector('.event-year').value.trim(), color);
  };
  swatch.addEventListener('input', () => setColor(swatch.value.toUpperCase()));
  hex.addEventListener('input', () => {
    const color = normalizeHex(hex.value);
    if (color) { swatch.value = color.toLowerCase(); row.style.setProperty('--event-color', color); hex.removeAttribute('aria-invalid'); recolorEventYear(year.value.trim(), color); }
    else hex.setAttribute('aria-invalid', 'true');
  });
  // On leaving the field, tidy a valid code or fall back to the last valid colour.
  hex.addEventListener('blur', () => setColor(normalizeHex(hex.value) || swatch.value.toUpperCase()));
  row.querySelector('.event-remove').addEventListener('click', () => {
    row.remove();
    updateEventRemoveButtons();
    $('eventRows').querySelector('.event-year')?.focus();
  });
  setColor(nextEventColor());
  $('eventRows').appendChild(row);
  updateEventRemoveButtons();
  return row;
}
$('addEventRow').addEventListener('click', () => addEventRow().querySelector('.event-year').focus());

// Everything the Events panel holds, ready for the analysis tool.
function collectEventSettings() {
  const filterType = selectedEventFilter();
  const filter = { type: filterType };
  if (filterType === 'distance') filter.radius_km = $('eventRadius').value.trim();
  if (filterType === 'watershed') filter.watershed_name = $('eventWatershedName').value.trim();
  if (filterType === 'polygon') filter.polygon_geojson = eventPolygonDocument;
  return {
    site: parseLatLng($('eventSiteCoords').value),
    filter,
    events: Array.from(document.querySelectorAll('#eventRows .event-row'), row => ({
      year: row.querySelector('.event-year').value.trim(),
      color: row.querySelector('.event-swatch').value.toUpperCase(),
    })),
  };
}

// ---- Events: Filter Map ----------------------------------------------------
// One /fx_main request per year with the shared site/area filter; each year is drawn in its row's colour.
const eventStyle = color => ({ color, weight: 1.5, fillColor: color, fillOpacity: .45 });
let eventResultsLayer = null;
let eventYearLayers = new Map(); // year -> fire layer from buildFireLayer
let eventRefreshers = [];
let eventsBusy = false;

function recolorEventYear(year, color) {
  const fireLayer = eventYearLayers.get(year);
  if (!fireLayer) return;
  fireLayer.polygons.setStyle(eventStyle(color));
  for (const { dot } of fireLayer.entries) dot.setStyle({ color, fillColor: color });
  const item = document.querySelector(`#eventsSummary li[data-year="${year}"]`);
  if (item) item.style.setProperty('--event-color', color);
}
function setEventsBusy(active, message = 'Loading fires…') {
  eventsBusy = active;
  $('eventsLoading').hidden = !active;
  $('eventsLoadingText').textContent = message;
  $('eventsPanel').setAttribute('aria-busy', String(active));
  for (const id of ['eventsFilterButton', 'eventsReset', 'addEventRow', 'eventPolygonFile']) $(id).disabled = active;
}
function clearEventResults() {
  if (eventResultsLayer) map.removeLayer(eventResultsLayer);
  eventResultsLayer = null;
  for (const refresh of eventRefreshers) map.off('zoomend', refresh);
  eventRefreshers = [];
  eventYearLayers = new Map();
  $('eventsSummary').replaceChildren();
  $('eventsSummary').hidden = true;
}
// Builds the area part of the request from the Events settings, or throws a message for the user.
function eventAreaFilter(settings) {
  const { filter } = settings;
  if (filter.type === 'distance') {
    if (!settings.site) throw new Error('Enter or pick a site location.');
    if (!filter.radius_km) throw new Error('Enter a distance from the site.');
    return { distance_coords: `${settings.site.lat}, ${settings.site.lng}`, distance_radius: filter.radius_km };
  }
  if (filter.type === 'watershed') {
    if (!filter.watershed_name) throw new Error('Enter or browse for a watershed.');
    return { watershed_name: filter.watershed_name };
  }
  if (!filter.polygon_geojson) throw new Error('Upload a GeoJSON boundary.');
  return { polygon_geojson: filter.polygon_geojson };
}
$('eventsForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (eventsBusy) return;
  $('eventsError').hidden = true;
  let area, events;
  try {
    if (!fireDataReady) throw new Error('The fire data is still loading. Try again once it is ready.');
    const settings = collectEventSettings();
    area = eventAreaFilter(settings);
    events = settings.events.filter(({ year }) => year !== '');
    if (!events.length) throw new Error('Enter at least one fire year.');
    const years = events.map(({ year }) => year);
    const repeated = years.find((year, i) => years.indexOf(year) !== i);
    if (repeated) throw new Error(`${repeated} is listed more than once.`);
    if (events.some(({ year }) => !/^\d{4}$/.test(year))) throw new Error('Fire years must be four-digit years.');
  } catch (error) {
    showError(error.message, 'eventsError');
    return;
  }
  setEventsBusy(true);
  try {
    const results = [];
    let extras = null;
    for (const [i, { year }] of events.entries()) {
      $('eventsLoadingText').textContent = `Loading ${year} (${i + 1} of ${events.length})…`;
      const response = await postJSON('/fx_main', { ...area, min_year: year, max_year: year, provinces: ['ALL'], polygon_tol: $('polygonTol').value.trim() });
      const data = await response.json();
      results.push({ year, data });
      extras ??= data;
    }
    // Build everything before removing the previous results so a failure keeps them.
    const layers = [];
    const areaLayers = [];
    const yearLayers = new Map();
    const summary = [];
    let total = 0;
    for (const { year, data } of results) {
      const color = events.find(e => e.year === year).color;
      const fireLayer = buildFireLayer(data.fires, eventStyle(color));
      layers.push(fireLayer.layer);
      yearLayers.set(year, fireLayer);
      const count = data.fires.features.length;
      total += count;
      const item = document.createElement('li');
      item.dataset.year = year;
      item.style.setProperty('--event-color', color);
      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      item.append(swatch, `${year} · ${count.toLocaleString()} ${count === 1 ? 'fire' : 'fires'}`);
      summary.push(item);
    }
    if (extras?.user_buffer) areaLayers.push(L.geoJSON(extras.user_buffer, { style: { color: '#ffd23f', weight: 2, fillOpacity: .06 }, interactive: false }));
    if (extras?.watershed_polygon) areaLayers.push(L.geoJSON(extras.watershed_polygon, { style: { color: '#a7bbeb', weight: 2, fillOpacity: .07 }, interactive: false }));
    layers.unshift(...areaLayers);
    clearEventResults();
    eventResultsLayer = L.layerGroup(layers).addTo(map);
    eventYearLayers = yearLayers;
    for (const fireLayer of yearLayers.values()) {
      map.on('zoomend', fireLayer.refresh);
      eventRefreshers.push(fireLayer.refresh);
    }
    if (eventBoundaryLayer) eventBoundaryLayer.bringToFront();
    $('eventsSummary').replaceChildren(...summary);
    $('eventsSummary').hidden = false;
    $('eventsFound').textContent = `${total.toLocaleString()} ${total === 1 ? 'fire' : 'fires'} matched.`;
    const bounds = L.latLngBounds([]);
    for (const fireLayer of yearLayers.values()) bounds.extend(fireLayer.polygons.getBounds());
    if (!bounds.isValid()) for (const layer of [...areaLayers, eventBoundaryLayer].filter(Boolean)) bounds.extend(layer.getBounds());
    if (bounds.isValid()) fitBoundary(bounds);
    for (const fireLayer of yearLayers.values()) fireLayer.refresh();
  } catch (error) {
    showError(error.message, 'eventsError');
  } finally {
    setEventsBusy(false);
  }
});
$('eventsReset').addEventListener('click', () => {
  if (eventsBusy) return;
  clearEventResults();
  $('eventsForm').reset();
  for (const section of document.querySelectorAll('.event-filter')) section.hidden = section.dataset.filter !== 'distance';
  placeSiteMarker(null);
  setPickingSite(false);
  $('eventRemovePolygon').click();
  $('eventRows').replaceChildren();
  addEventRow();
  $('eventsError').hidden = true;
  $('eventsFound').textContent = 'Add fire years, then filter.';
});

addEventRow();
