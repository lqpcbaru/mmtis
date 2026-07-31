/**
 * weatherPage.js
 * Controller for pages/weather.html (Phase 3 — Weather module).
 */

import { qs, el, icon } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { detailRow, detailHead, impactNote } from '../components/moduleDetail.js';
import { fetchWeather } from '../services/weatherService.js';
import { mockStationLocation } from '../data/mockData.js';

const navRoot = qs('#nav-root');
const heroRoot = qs('#weather-hero-root');
const detailRoot = qs('#weather-detail-root');
const noteRoot = qs('#weather-note-root');

navRoot.append(createNavBar({ active: 'weather', basePath: '../' }));

function buildAdvisory(weather) {
  if (weather.rainProbabilityPct >= 60) {
    return 'High rain probability may reduce visibility during patrol windows \u2014 plan radar-assisted coverage and expect small craft to shelter early.';
  }
  if (weather.visibilityKm < 4) {
    return 'Visibility is reduced. Favour close-in coverage and lean on radar/AIS rather than visual sighting for boundary work.';
  }
  return 'Conditions are unremarkable for surveillance and boarding operations \u2014 no visibility or precipitation constraint in effect.';
}

async function load() {
  const { lat, lon } = mockStationLocation;
  const weather = await fetchWeather(lat, lon, new Date());

  heroRoot.innerHTML = '';
  const hero = el('div', { class: 'module-hero glass-card enter-up' });
  hero.append(
    el('div', { class: 'module-hero__icon', children: [icon(weather.icon)] }),
    el('div', {
      children: [
        el('span', { class: 'module-hero__value', children: [`${weather.temperatureC.toFixed(1)}\u00b0`] }),
        el('span', { class: 'module-hero__unit', children: ['Celsius'] }),
      ],
    }),
    el('span', { class: 'dial-hero__title', children: [weather.condition] }),
  );
  heroRoot.append(hero);

  detailRoot.innerHTML = '';
  const card = el('div', { class: 'module-detail glass-card enter-up' });
  card.append(
    detailHead({
      title: 'Weather Snapshot',
      description: 'Live surface conditions at the station used to feed the Marine Intelligence Engine.',
      statValue: `${weather.rainProbabilityPct}%`,
      statLabel: 'Rain Probability',
    }),
    el('div', {
      class: 'detail-grid',
      children: [
        detailRow('Feels Like', 'thermometer-half', `${weather.feelsLikeC.toFixed(1)} \u00b0C`),
        detailRow('Humidity', 'droplet-half', `${weather.humidityPct}%`),
        detailRow('Pressure', 'speedometer', `${weather.pressureHpa.toFixed(1)} hPa`),
        detailRow('Visibility', 'eye', `${weather.visibilityKm.toFixed(1)} km`),
      ],
    }),
  );
  detailRoot.append(card);

  noteRoot.innerHTML = '';
  const note = el('div', { class: 'impact-notes enter-up', attrs: { style: 'grid-template-columns:1fr' } });
  note.append(impactNote({ variant: 'happens', iconName: 'binoculars', label: 'Patrol Note', text: buildAdvisory(weather) }));
  noteRoot.append(note);
}

load();
