/**
 * windPage.js
 * Controller for pages/wind.html (Phase 3 — Wind module).
 */

import { qs, el } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { createCompass } from '../components/compass.js';
import { detailRow, detailHead, impactNote } from '../components/moduleDetail.js';
import { fetchWind } from '../services/windService.js';
import { mockStationLocation } from '../data/mockData.js';
import { classifyBeaufort } from '../data/moduleContent.js';

const navRoot = qs('#nav-root');
const heroRoot = qs('#wind-hero-root');
const detailRoot = qs('#wind-detail-root');
const noteRoot = qs('#wind-note-root');

navRoot.append(createNavBar({ active: 'wind', basePath: '../' }));

async function load() {
  const { lat, lon } = mockStationLocation;
  const wind = await fetchWind(lat, lon, new Date());
  const beaufort = classifyBeaufort(wind.speedKts);

  heroRoot.innerHTML = '';
  const hero = el('div', { class: 'module-hero glass-card enter-up' });
  const compassWrap = createCompass({ directionDeg: wind.directionDeg });
  compassWrap.classList.add('compass--lg');
  hero.append(
    compassWrap,
    el('div', {
      children: [
        el('span', { class: 'module-hero__value', children: [wind.speedKts.toFixed(0)] }),
        el('span', { class: 'module-hero__unit', children: [' kts'] }),
      ],
    }),
    el('span', { class: 'dial-hero__title', children: [`${wind.directionLabel} \u00b7 ${wind.directionDeg}\u00b0`] }),
  );
  heroRoot.append(hero);

  detailRoot.innerHTML = '';
  const card = el('div', { class: 'module-detail glass-card enter-up' });
  card.append(
    detailHead({
      title: `Beaufort Force ${beaufort.force} \u2014 ${beaufort.label}`,
      description: 'Live wind reading and its position on the Beaufort scale.',
      statValue: `${wind.gustKts.toFixed(0)}`,
      statLabel: 'Gust (kts)',
    }),
    el('div', {
      class: 'detail-grid',
      children: [
        detailRow('Direction', 'compass', `${wind.directionLabel} (${wind.directionDeg}\u00b0)`),
        detailRow('Speed', 'wind', `${wind.speedKts.toFixed(0)} kts`),
        detailRow('Gust', 'wind', `${wind.gustKts.toFixed(0)} kts`),
      ],
    }),
  );
  detailRoot.append(card);

  noteRoot.innerHTML = '';
  const note = el('div', { class: 'impact-notes enter-up', attrs: { style: 'grid-template-columns:1fr' } });
  note.append(impactNote({ variant: 'happens', iconName: 'binoculars', label: 'Patrol Note', text: beaufort.note }));
  noteRoot.append(note);
}

load();
