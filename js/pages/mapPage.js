/**
 * mapPage.js
 * Pengawal untuk pages/map.html (Modul Peta Operasi).
 *
 * Lapisan:
 *  - Peta asas OpenStreetMap.
 *  - Carta nautika OpenSeaMap (pelampung, tanda kedalaman).
 *  - Titik Panas AI \u2014 Skor Aktiviti Memancing sebenar daripada Enjin
 *    Gabungan Operasi, digunakan pada beberapa zon bernama
 *    (js/data/hotspotZones.js) dengan pengubah habitat am yang dilabel
 *    jujur \u2014 bukan data sensor sebenar setiap zon.
 *  - Kapal AIS \u2014 disambung kepada kontrak js/services/aisService.js
 *    sebenar. Tanpa kunci API, kekal tidak aktif, jadi kami tunjuk
 *    penanda demo yang dilabel jelas.
 *  - VMS (Demo) \u2014 sama seperti AIS, sistem kerajaan tanpa API awam;
 *    penanda demo sahaja.
 *  - Zon Memancing \u2014 gelang jarak ilustrasi (Zon A/B/C) berasaskan
 *    ambang batu nautika yang biasa diterbitkan di bawah Akta Perikanan
 *    1985. Bukan sempadan bertahap-tinjau rasmi.
 *  - Terumbu Buatan / Kawasan Larangan \u2014 titik/zon demo sahaja.
 *
 * CIRI BARU (Fasa 6): klik di mana-mana pada peta (bukan pada penanda
 * sedia ada) memaparkan popup dengan snapshot penuh \u2014 Cuaca, Angin,
 * Ombak, Air Pasang Surut, Bulan, Risiko dan Cadangan Operasi \u2014 dikira
 * secara LANGSUNG untuk koordinat yang diklik (bukan hanya bacaan
 * stesen), sebab semua servis data menerima sebarang lat/lon.
 *
 * Leaflet dimuatkan daripada tag skrip CDN dalam map.html sebelum modul
 * ini berjalan (skrip modul ditangguhkan secara automatik, jadi susunan
 * pemuatan selamat kedua-dua cara).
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
import {
  FISHING_ZONE_RINGS, ARTIFICIAL_REEFS, RESTRICTED_AREAS, VMS_DEMO_VESSELS, COASTAL_REFERENCE,
} from '../data/mapReferenceLayers.js';
import {
  bandHexColor, bandLabel, scoreToBand, clamp,
} from '../utils/scoring.js';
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
  attribution: 'Tanda nautika: penyumbang OpenSeaMap',
  maxZoom: 18,
});
seamarkOverlay.addTo(map);

function divIcon(className, size = 18) {
  return L.divIcon({
    className: '', // elak gaya kotak ikon lalai Leaflet
    html: `<div class="${className}" style="width:${size}px;height:${size}px"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// --- Penanda stesen -------------------------------------------------------
L.marker([stationLat, stationLon], { icon: divIcon('map-marker map-marker--station') })
  .addTo(map)
  .bindPopup(`<div class="map-popup__title">${stationName}</div><div class="map-popup__row"><span>Titik rujukan stesen</span></div>`);

// --- Titik Panas AI (skor enjin sebenar + pengubah habitat) --------------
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
    const radius = 400 + (zoneScore / 100) * 900; // meter, 400-1300m

    const circle = L.circle([zone.lat, zone.lon], {
      radius,
      color,
      weight: 2,
      fillColor: color,
      fillOpacity: 0.22,
    });
    circle.bindPopup(`
      <div class="map-popup__title">${zone.name}</div>
      <div class="map-popup__row"><span>Skor Aktiviti Memancing</span><strong>${zoneScore}/100</strong></div>
      <div class="map-popup__row"><span>Tahap</span><strong>${bandLabel(zoneBand)}</strong></div>
      <div class="map-popup__note">${zone.note}</div>
    `);
    circle.addTo(hotspotLayer);
  });

  hotspotLayer.addTo(map);
}

// --- Lapisan kapal AIS (kontrak sebenar; penanda demo sehingga ada kunci) ---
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
    <div class="map-popup__row"><span>Kelajuan</span><strong>${speedKts.toFixed(1)} knot</strong></div>
    <div class="map-popup__row"><span>Haluan</span><strong>${headingDeg}\u00b0</strong></div>
  `);
  marker.addTo(aisLayer);
}

// Percubaan langganan sebenar — tidak aktif dan catat amaran sehingga kunci
// API aisstream.io dikonfigurasi dalam js/services/aisService.js.
subscribeToAISPositions({
  apiKey: '',
  boundingBox: [[stationLat - 0.3, stationLon - 0.3], [stationLat + 0.3, stationLon + 0.3]],
  onPosition: (position) => {
    renderVesselMarker({
      name: position.name, lat: position.lat, lon: position.lon, speedKts: position.speedKts ?? 0, headingDeg: position.headingDeg ?? 0,
    });
  },
});

// Tiada kunci dikonfigurasi dalam binaan ini, jadi isi dengan kapal demo
// yang dilabel jelas berbanding menghantar lapisan kosong yang tidak meyakinkan.
DEMO_VESSELS.forEach(renderVesselMarker);
aisLayer.addTo(map);

// --- VMS (Demo) — sistem kerajaan tanpa API awam, penanda demo sahaja ------
const vmsLayer = L.layerGroup();
VMS_DEMO_VESSELS.forEach((v) => {
  const marker = L.marker([v.lat, v.lon], { icon: divIcon('map-marker map-marker--vms', 14) });
  marker.bindPopup(`
    <div class="map-popup__title">${v.name}</div>
    <div class="map-popup__row"><span>Kelas Vesel</span><strong>${v.vesselClass}</strong></div>
    <div class="map-popup__row"><span>Laporan Terakhir</span><strong>${v.lastReportMin} minit lalu</strong></div>
    <div class="map-popup__note">Data demo \u2014 VMS sebenar memerlukan sambungan Jabatan Perikanan Malaysia.</div>
  `);
  marker.addTo(vmsLayer);
});

// --- Zon Memancing (gelang jarak ilustrasi Zon A/B/C) ----------------------
const fishingZoneLayer = L.layerGroup();
FISHING_ZONE_RINGS.forEach((zone) => {
  const ring = L.circle([COASTAL_REFERENCE.lat, COASTAL_REFERENCE.lon], {
    radius: zone.radiusM,
    color: '#4a8fe0',
    weight: 1.5,
    dashArray: '6 6',
    fillOpacity: 0.03,
  });
  ring.bindPopup(`
    <div class="map-popup__title">${zone.name}</div>
    <div class="map-popup__note">${zone.note}</div>
    <div class="map-popup__note">Gelang ilustrasi sahaja \u2014 bukan sempadan bertahap-tinjau rasmi. Rujuk gazet Jabatan Perikanan Malaysia untuk sempadan tepat.</div>
  `);
  ring.addTo(fishingZoneLayer);
});

// --- Terumbu Buatan (demo) -------------------------------------------------
const reefLayer = L.layerGroup();
ARTIFICIAL_REEFS.forEach((reef) => {
  const marker = L.marker([reef.lat, reef.lon], { icon: divIcon('map-marker map-marker--reef', 16) });
  marker.bindPopup(`
    <div class="map-popup__title">${reef.name}</div>
    <div class="map-popup__note">${reef.note}</div>
  `);
  marker.addTo(reefLayer);
});

// --- Kawasan Larangan (demo) ------------------------------------------------
const restrictedLayer = L.layerGroup();
RESTRICTED_AREAS.forEach((area) => {
  const zone = L.circle([area.lat, area.lon], {
    radius: area.radiusM,
    color: '#ff5f5f',
    weight: 2,
    fillColor: '#ff5f5f',
    fillOpacity: 0.12,
  });
  zone.bindPopup(`
    <div class="map-popup__title">${area.name}</div>
    <div class="map-popup__note">${area.note}</div>
  `);
  zone.addTo(restrictedLayer);
});

// --- Ciri klik-untuk-maklumat: snapshot penuh untuk sebarang titik --------
const RISK_LABEL = {
  avoid: 'Elak Operasi', caution: 'Berhati-hati', suitable: 'Sesuai',
};

map.on('click', async (e) => {
  const { lat, lng } = e.latlng;
  const popup = L.popup()
    .setLatLng(e.latlng)
    .setContent('<div class="map-popup__loading">Memuatkan snapshot operasi\u2026</div>')
    .openOn(map);

  try {
    const now = new Date();
    const [weather, wind, wave, tide] = await Promise.all([
      fetchWeather(lat, lng, now),
      fetchWind(lat, lng, now),
      fetchWave(lat, lng, now),
      fetchTide(lat, lng, now),
    ]);
    const moon = getMoonSnapshot(now);
    const { patrolRecommendation } = runIntelligenceEngine({
      moon, tide, weather, wind, wave,
    });

    popup.setContent(`
      <div class="map-popup__title">Snapshot Operasi</div>
      <div class="map-popup__row"><span>Cuaca</span><strong>${weather.condition}, ${weather.temperatureC.toFixed(1)}\u00b0C</strong></div>
      <div class="map-popup__row"><span>Angin</span><strong>${wind.speedKts.toFixed(0)} knot, ${wind.directionLabel}</strong></div>
      <div class="map-popup__row"><span>Ombak</span><strong>${wave.heightM.toFixed(1)} m</strong></div>
      <div class="map-popup__row"><span>Air Pasang Surut</span><strong>${tide.currentHeightM.toFixed(2)} m, ${tide.regime === 'spring' ? 'Pasang Besar' : 'Pasang Kecil'}</strong></div>
      <div class="map-popup__row"><span>Fasa Bulan</span><strong>${moon.phase.name}</strong></div>
      <span class="map-popup__risk-badge map-popup__risk-badge--${patrolRecommendation.level}">${RISK_LABEL[patrolRecommendation.level]}</span>
      <div class="map-popup__note">${patrolRecommendation.message}</div>
    `);
  } catch (err) {
    popup.setContent('<div class="map-popup__note">Gagal memuatkan snapshot \u2014 sila cuba lagi.</div>');
    // eslint-disable-next-line no-console
    console.error('[MMTIS map] gagal memuatkan snapshot klik:', err);
  }
});

// --- Kawalan lapisan + legenda ---------------------------------------------
L.control.layers(
  { 'Peta Asas OpenStreetMap': osmBase },
  {
    'Carta Nautika (OpenSeaMap)': seamarkOverlay,
    'Titik Panas AI': hotspotLayer,
    'Kapal AIS (Demo)': aisLayer,
    'VMS (Demo)': vmsLayer,
    'Zon Memancing (Ilustrasi)': fishingZoneLayer,
    'Terumbu Buatan (Demo)': reefLayer,
    'Kawasan Larangan (Demo)': restrictedLayer,
  },
  { collapsed: false },
).addTo(map);

loadHotspots().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[MMTIS map] gagal mengira skor titik panas:', err);
});
