/**
 * mapPage.js
 * Controller for pages/map.html (Phase 5 — Marine Map module).
 *
 * Layers:
 *  - OpenStreetMap base tiles.
 *  - OpenSeaMap seamark overlay (buoys, depth markers, nautical features).
 *  - Fishing Suitability Hotspots — the live Fishing Activity Score from
 *    the Marine Intelligence Engine, applied to a handful of named zones
 *    (see js/data/hotspotZones.js) with an honestly-labelled habitat
 *    modifier, not fabricated per-zone sensor data.
 *  - AIS Vessels — wired to the real js/services/aisService.js contract.
 *    Without an API key configured it stays inert, so we show clearly
 *    labelled demo markers instead of an empty layer.
 *
 * Leaflet itself is loaded from a CDN script tag in map.html before this
 * module runs (module scripts are deferred, so load order is safe either
 * way).
 */

import { qs } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { fetchWeather } from '../services/weatherService.js';
import { fetchWind } from '../services/windService.js';
import { fetchWave } from '../services/waveService.js';
import { fetchTide } from '../services/tideService.js';
import { runIntelligenceEngine } from '../services/intelligenceEngine.js';
import { getMoonSnapshot } from '../utils/moonMath.js';
import { mockStationLocation } from '../data/mockData.js';
import { HOTSPOT_ZONES } from '../data/hotspotZones.js';
import { bandHexColor, bandLabel, scoreToBand, clamp } from '../utils/scoring.js';
import { subscribeToAISPositions } from '../services/aisService.js';

const navRoot = qs('#nav-root');
navRoot.append(createNavBar({ active: 'map', basePath: '../' }));

const { lat: stationLat, lon: stationLon, name: stationName } = mockStationLocation;

const map = L.map('marine-map', { zoomControl: true }).setView([stationLat, stationLon], 11);

const osmBase = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 18,
}).addTo(map);

const seamarkOverlay = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
  attribution: 'Nautical marks: OpenSeaMap contributors',
  maxZoom: 18,
});
seamarkOverlay.addTo(map);

function divIcon(className, size = 18) {
  return L.divIcon({
    className: '', // avoid Leaflet's default icon box styling
    html: `<div class="${className}" style="width:${size}px;height:${size}px"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// --- Station marker -----------------------------------------------------
L.marker([stationLat, stationLon], { icon: divIcon('map-marker map-marker--station') })
  .addTo(map)
  .bindPopup(`<div class="map-popup__title">${stationName}</div><div class="map-popup__row"><span>Station reference point</span></div>`);

// --- Fishing suitability hotspots (real engine score + habitat modifier) ---
const hotspotLayer = L.layerGroup();

async function loadHotspots() {
  const now = new Date();
  const [weather, wind, wave, tide] = await Promise.all([
    fetchWeather(stationLat, stationLon, now),
    fetchWind(stationLat, stationLon, now),
    fetchWave(stationLat, stationLon, now),
    fetchTide(stationLat, stationLon, now),
  ]);
  const moon = getMoonSnapshot(now);
  const { fishingActivity } = runIntelligenceEngine({
    moon, tide, weather, wind, wave,
  });

  HOTSPOT_ZONES.forEach((zone) => {
    const zoneScore = Math.round(clamp(fishingActivity.score + zone.modifier, 0, 100));
    const zoneBand = scoreToBand(zoneScore);
    const color = bandHexColor(zoneBand);
    const radius = 400 + (zoneScore / 100) * 900; // metres, 400-1300m

    const circle = L.circle([zone.lat, zone.lon], {
      radius,
      color,
      weight: 2,
      fillColor: color,
      fillOpacity: 0.22,
    });
    circle.bindPopup(`
      <div class="map-popup__title">${zone.name}</div>
      <div class="map-popup__row"><span>Fishing Activity Score</span><strong>${zoneScore}/100</strong></div>
      <div class="map-popup__row"><span>Band</span><strong>${bandLabel(zoneBand)}</strong></div>
      <div class="map-popup__note">${zone.note}</div>
    `);
    circle.addTo(hotspotLayer);
  });

  hotspotLayer.addTo(map);
}

// --- AIS vessel layer (real contract; demo markers until a key exists) ---
const aisLayer = L.layerGroup();

const DEMO_VESSELS = [
  {
    mmsi: '5330-DEMO-01', name: 'Demo Trawler Selat', lat: 3.021, lon: 101.365, speedKts: 4.2, headingDeg: 210,
  },
  {
    mmsi: '5330-DEMO-02', name: 'Demo Longliner Harapan', lat: 2.978, lon: 101.412, speedKts: 6.8, headingDeg: 45,
  },
  {
    mmsi: '5330-DEMO-03', name: 'Demo Patrol Craft', lat: 3.006, lon: 101.395, speedKts: 12.0, headingDeg: 300,
  },
];

function renderVesselMarker({
  name, lat, lon, speedKts, headingDeg,
}) {
  const marker = L.marker([lat, lon], { icon: divIcon('map-marker map-marker--vessel', 14) });
  marker.bindPopup(`
    <div class="map-popup__title">${name}</div>
    <div class="map-popup__row"><span>Speed</span><strong>${speedKts.toFixed(1)} kts</strong></div>
    <div class="map-popup__row"><span>Heading</span><strong>${headingDeg}\u00b0</strong></div>
  `);
  marker.addTo(aisLayer);
}

// Real subscription attempt — no-ops and logs a warning until an
// aisstream.io API key is configured in js/services/aisService.js.
subscribeToAISPositions({
  apiKey: '',
  boundingBox: [[stationLat - 0.3, stationLon - 0.3], [stationLat + 0.3, stationLon + 0.3]],
  onPosition: (position) => {
    renderVesselMarker({
      name: position.name, lat: position.lat, lon: position.lon, speedKts: position.speedKts ?? 0, headingDeg: position.headingDeg ?? 0,
    });
  },
});

// No key configured in this build, so populate with clearly labelled demo
// vessels instead of shipping an empty, unconvincing layer.
DEMO_VESSELS.forEach(renderVesselMarker);
aisLayer.addTo(map);

// --- Layer control + legend ---------------------------------------------
L.control.layers(
  { 'OpenStreetMap Base': osmBase },
  {
    'Nautical Chart (OpenSeaMap)': seamarkOverlay,
    'Fishing Suitability Hotspots': hotspotLayer,
    'AIS Vessels (Demo)': aisLayer,
  },
  { collapsed: false },
).addTo(map);

loadHotspots().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[MMTIS map] failed to compute hotspot scores:', err);
});
