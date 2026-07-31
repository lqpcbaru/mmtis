/**
 * app.js
 * MMTIS dashboard entry point.
 *
 * Responsibilities:
 *  1. Pull today's snapshot from every data source (real moon math, stub
 *     Hijri/weather/wind/wave/tide services).
 *  2. Run the Marine Intelligence Engine (Phase 4) on that snapshot to get
 *     the real Fishing Activity Score, Marine Intelligence Score and Patrol
 *     Recommendation — no more mocked scores.
 *  3. Render the bridge strip, signature dial, instrument grid, patrol
 *     banner and bottom row from the result.
 *  4. Show a skeleton loading state while the (simulated) fetches resolve,
 *     exactly as it will behave once Phase 5 wires in real network calls.
 */

import { qs, delay, el } from './utils/dom.js';
import { formatGregorianLong } from './utils/dateUtils.js';
import { getMoonSnapshot } from './utils/moonMath.js';

import { fetchHijriDate } from './services/hijriService.js';
import { fetchWeather } from './services/weatherService.js';
import { fetchWind } from './services/windService.js';
import { fetchWave } from './services/waveService.js';
import { fetchTide } from './services/tideService.js';
import { runIntelligenceEngine } from './services/intelligenceEngine.js';

import { mockStationLocation } from './data/mockData.js';

import { createBridgeStrip } from './components/bridgeStrip.js';
import { createDial, bandPill } from './components/dial.js';
import { createInstrumentCard } from './components/instrumentCard.js';
import { createCompass } from './components/compass.js';
import { createMoonBadge } from './components/moonBadge.js';
import { createPatrolBanner } from './components/patrolBanner.js';
import { createNavBar } from './components/navBar.js';

const roots = {
  bridge: qs('#bridge-strip-root'),
  nav: qs('#nav-root'),
  dial: qs('#dial-hero-root'),
  grid: qs('#instrument-grid-root'),
  banner: qs('#patrol-banner-root'),
  bottom: qs('#bottom-row-root'),
};

roots.nav.append(createNavBar({ active: 'dashboard', basePath: '' }));

async function loadDashboard() {
  const now = new Date();
  const { lat, lon } = mockStationLocation;

  const [hijri, weather, wind, wave, tide] = await Promise.all([
    fetchHijriDate(now),
    fetchWeather(lat, lon, now),
    fetchWind(lat, lon, now),
    fetchWave(lat, lon, now),
    fetchTide(lat, lon, now),
    delay(650), // keeps the skeleton state visible briefly, matches real network latency
  ]);

  const moon = getMoonSnapshot(now);

  // Phase 4: run the real fusion engine instead of reading mocked output.
  const { marineIntelligence, fishingActivity, patrolRecommendation } = runIntelligenceEngine({
    moon, tide, weather, wind, wave,
  });

  renderBridgeStrip({ now, hijri, moon });
  renderDialHero(marineIntelligence);
  renderInstrumentGrid({
    tide, weather, wind, wave, marineIntelligence,
  });
  renderPatrolBanner(patrolRecommendation);
  renderBottomRow({
    moon, hijri, tide, fishingActivity,
  });
}

function renderBridgeStrip({ now, hijri, moon }) {
  roots.bridge.innerHTML = '';
  roots.bridge.append(createBridgeStrip({
    gregorianLabel: formatGregorianLong(now),
    hijriLabel: hijri.label,
    moonPhaseName: moon.phase.name,
    illumination: moon.illumination,
    waxing: moon.waxing,
  }));
}

function renderDialHero(marineIntelligence) {
  roots.dial.innerHTML = '';
  const card = el('div', { class: 'dial-hero glass-card enter-up' });
  card.append(
    createDial({ value: marineIntelligence.score, band: marineIntelligence.band }),
    el('div', { class: 'dial-hero__title', children: ['Marine Intelligence Score'] }),
    bandPill(marineIntelligence.band),
    el('p', { class: 'dial-hero__caption', children: [marineIntelligence.summary] }),
  );
  roots.dial.append(card);
}

function renderInstrumentGrid({
  tide, weather, wind, wave, marineIntelligence,
}) {
  roots.grid.innerHTML = '';

  const tideCard = createInstrumentCard({
    variant: 'tide',
    iconName: 'water',
    title: 'Tide',
    subtitle: `${tide.regime === 'spring' ? 'Spring' : 'Neap'} tide · ${tide.trend}`,
    value: tide.currentHeightM.toFixed(2),
    unit: 'm',
    meta: [
      { label: 'High Tide', value: `${tide.highTide.time} · ${tide.highTide.heightM.toFixed(2)} m` },
      { label: 'Low Tide', value: `${tide.lowTide.time} · ${tide.lowTide.heightM.toFixed(2)} m` },
      { label: 'Next Tide', value: `${tide.nextTide.type} · ${tide.nextTide.time}` },
      { label: 'Tidal Range', value: `${tide.tidalRangeM.toFixed(2)} m` },
    ],
  });

  const weatherCard = createInstrumentCard({
    variant: 'weather',
    iconName: 'cloud-sun',
    title: 'Weather',
    subtitle: weather.condition,
    value: weather.temperatureC.toFixed(1),
    unit: '°C',
    meta: [
      { label: 'Feels Like', value: `${weather.feelsLikeC.toFixed(1)} °C` },
      { label: 'Humidity', value: `${weather.humidityPct}%` },
      { label: 'Pressure', value: `${weather.pressureHpa.toFixed(1)} hPa` },
      { label: 'Visibility', value: `${weather.visibilityKm.toFixed(1)} km` },
      { label: 'Rain Probability', value: `${weather.rainProbabilityPct}%` },
    ],
  });

  const windCard = createInstrumentCard({
    variant: 'wind',
    iconName: 'wind',
    title: 'Wind',
    subtitle: `Beaufort ${wind.beaufort}`,
    value: wind.speedKts.toFixed(0),
    unit: 'kts',
    visual: createCompass({ directionDeg: wind.directionDeg }),
    meta: [
      { label: 'Direction', value: `${wind.directionLabel} (${wind.directionDeg}°)` },
      { label: 'Gust', value: `${wind.gustKts.toFixed(0)} kts` },
    ],
  });

  const waveCard = createInstrumentCard({
    variant: 'wave',
    iconName: 'tsunami',
    title: 'Wave',
    subtitle: wave.seaState,
    value: wave.heightM.toFixed(1),
    unit: 'm',
    meta: [
      { label: 'Period', value: `${wave.periodSec.toFixed(1)} s` },
      { label: 'Direction', value: `${wave.directionLabel} (${wave.directionDeg}°)` },
    ],
  });

  const currentCard = createInstrumentCard({
    variant: 'current',
    iconName: 'water',
    title: 'Current',
    subtitle: 'Tidal current strength',
    value: tide.currentStrengthKts.toFixed(1),
    unit: 'kts',
    meta: [
      { label: 'Set (direction to)', value: `${tide.currentSetLabel} (${tide.currentSetDeg}°)` },
      { label: 'Driven by', value: `${tide.regime === 'spring' ? 'Spring' : 'Neap'} tide` },
    ],
  });

  const summaryCard = createInstrumentCard({
    variant: 'moon',
    iconName: 'clipboard-data',
    title: 'Condition Summary',
    subtitle: 'Environmental snapshot',
    value: marineIntelligence.band === 'high' || marineIntelligence.band === 'very-high' ? 'Favourable' : 'Mixed',
    meta: marineIntelligence.factors.map((f) => ({
      label: f.label,
      value: f.weight === 'positive' ? '▲' : f.weight === 'negative' ? '▼' : '—',
    })),
  });

  const linkMap = {
    tide: 'pages/tide.html',
    weather: 'pages/weather.html',
    wind: 'pages/wind.html',
    wave: 'pages/wave.html',
    current: 'pages/tide.html', // current strength is tide-driven; same detail page
  };

  [tideCard, weatherCard, windCard, waveCard, currentCard, summaryCard].forEach((card, i) => {
    card.classList.add('enter-up');
    card.style.animationDelay = `${i * 60}ms`;
    const href = linkMap[card.className.match(/instrument-card--(\w+)/)?.[1]];
    if (href) {
      const link = el('a', { class: 'card-link', attrs: { href } });
      link.append(card);
      roots.grid.append(link);
    } else {
      roots.grid.append(card);
    }
  });
}

function renderPatrolBanner(patrolRecommendation) {
  roots.banner.innerHTML = '';
  const banner = createPatrolBanner(patrolRecommendation);
  banner.classList.add('enter-up');
  roots.banner.append(banner);
}

function renderBottomRow({
  moon, hijri, tide, fishingActivity,
}) {
  roots.bottom.innerHTML = '';

  const fishingCard = createInstrumentCard({
    variant: 'fishing',
    iconName: 'life-preserver',
    title: 'Fishing Activity',
    subtitle: 'Estimated environmental suitability',
    value: fishingActivity.score.toString(),
    unit: '/ 100',
    meta: fishingActivity.reasoning.map((reason, i) => ({ label: `Factor ${i + 1}`, value: reason })),
  });

  const moonCard = createInstrumentCard({
    variant: 'moon',
    iconName: 'moon-stars',
    title: 'Moon Snapshot',
    subtitle: `${moon.tideRegime === 'spring' ? 'Spring' : 'Neap'} tide window`,
    value: moon.phase.name,
    visual: createMoonBadge({ illumination: moon.illumination, waxing: moon.waxing }),
    meta: [
      { label: 'Illumination', value: `${Math.round(moon.illumination * 100)}%` },
      { label: 'Moon Age', value: `${moon.age.toFixed(1)} days` },
      { label: 'Trend', value: moon.waxing ? 'Waxing' : 'Waning' },
    ],
  });

  const hijriCard = createInstrumentCard({
    variant: 'tide',
    iconName: 'calendar-week',
    title: 'Hijri Reference',
    subtitle: 'Islamic calendar cross-reference',
    value: hijri.day.toString(),
    unit: hijri.monthName,
    meta: [
      { label: 'Year (AH)', value: hijri.year.toString() },
      { label: 'Tide Regime', value: tide.regime === 'spring' ? 'Spring Tide' : 'Neap Tide' },
      { label: 'Source', value: hijri.source === 'api' ? 'Live API' : 'Local approximation' },
    ],
  });

  [fishingCard, moonCard, hijriCard].forEach((card, i) => {
    card.classList.add('enter-up');
    card.style.animationDelay = `${i * 60}ms`;
    roots.bottom.append(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard().catch((err) => {
    // Defensive: surface a visible error state rather than a silently blank dashboard.
    console.error('[MMTIS] Failed to load dashboard data:', err);
    roots.grid.innerHTML = '<p style="color:var(--c-patrol-coral)">Unable to load marine data. Check the console for details.</p>';
  });
});
