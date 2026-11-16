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

function setPanelOpen(open) {
  $('filterPanel').hidden = !open;
  $('filterToggle').setAttribute('aria-expanded', String(open));
  if (!open && $('filterPanel').contains(document.activeElement)) $('filterToggle').focus();
  map.invalidateSize();
}
$('filterToggle').addEventListener('click', () => setPanelOpen($('filterPanel').hidden));
$('collapseFilters').addEventListener('click', () => setPanelOpen(false));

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

function buildFireLayer(fires) {
  const polygons = L.geoJSON(fires, {
    style: FIRE_STYLE,
    onEachFeature: (feature, layer) => layer.bindPopup(popupDetails(feature.properties || {})),
  });
  const dots = L.layerGroup();
  const entries = [];
  polygons.eachLayer(layer => {
    const bounds = typeof layer.getBounds === 'function' ? layer.getBounds() : null;
    if (!bounds || !bounds.isValid()) return;
    const dot = L.circleMarker(bounds.getCenter(), { ...FIRE_STYLE, renderer: fireDotRenderer, radius: 4, weight: 1.5, fillOpacity: .9 });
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

$('polygonFile').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file || busy) return;
  $('errorMessage').hidden = true;
  setBusy(true, 'Checking boundary…');
  try {
    if (!/\.(geojson|json)$/i.test(file.name)) throw new Error('Choose a .geojson or .json file.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Boundary must be 10 MB or smaller.');
    let document;
    try { document = JSON.parse(await file.text()); } catch { throw new Error('Could not read the file. Choose valid GeoJSON.'); }
    const response = await postJSON('/validate_polygon', { polygon_geojson: document });
    const data = await response.json();
    const preview = L.geoJSON(data.geometry, { style: { color: '#72d5d9', weight: 2, fillOpacity: .06 }, interactive: false });
    const bounds = preview.getBounds();
    if (!bounds.isValid()) throw new Error('Boundary has no displayable geometry.');
    preview.addTo(map);
    if (boundaryLayer) map.removeLayer(boundaryLayer);
    boundaryLayer = preview;
    polygonDocument = document;
    $('polygonStatus').textContent = `${file.name} · ready to filter.`;
    $('removePolygon').hidden = false;
    map.fitBounds(bounds, { paddingTopLeft: [$('filterPanel').hidden ? 20 : Math.min(360, map.getSize().x / 2), 80], paddingBottomRight: [35, 35], maxZoom: 12 });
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

$('watershedExplorerButton').addEventListener('click', async () => {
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
          $('watershedName').value = name;
          $('watershedDialog').close();
          setPanelOpen(true);
          $('watershedName').focus();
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
});
map.on('click', event => {
  const content = document.createElement('div');
  content.textContent = `${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`;
  L.popup().setLatLng(event.latlng).setContent(content).openOn(map);
});
