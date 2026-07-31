/**
 * wavePage.js
 * Controller for pages/wave.html (Phase 3 — Wave module).
 */

import { qs, el, icon } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { detailRow, detailHead, impactNote } from '../components/moduleDetail.js';
import { fetchWave } from '../services/waveService.js';
import { mockStationLocation } from '../data/mockData.js';
import { classifySeaState } from '../data/moduleContent.js';

const navRoot = qs('#nav-root');
const heroRoot = qs('#wave-hero-root');
const detailRoot = qs('#wave-detail-root');
const noteRoot = qs('#wave-note-root');

navRoot.append(createNavBar({ active: 'wave', basePath: '../' }));

async function load() {
  const { lat, lon } = mockStationLocation;
  const wave = await fetchWave(lat, lon, new Date());
  const seaState = classifySeaState(wave.heightM);

  heroRoot.innerHTML = '';
  const hero = el('div', { class: 'module-hero glass-card enter-up' });
  hero.append(
    el('div', { class: 'module-hero__icon', children: [icon('tsunami')] }),
    el('div', {
      children: [
        el('span', { class: 'module-hero__value', children: [wave.heightM.toFixed(1)] }),
        el('span', { class: 'module-hero__unit', children: [' m'] }),
      ],
    }),
    el('span', { class: 'state-badge', attrs: { style: 'color:var(--c-tide-blue)' }, children: [seaState.state] }),
  );
  heroRoot.append(hero);

  detailRoot.innerHTML = '';
  const card = el('div', { class: 'module-detail glass-card enter-up' });
  card.append(
    detailHead({
      title: `Sea Condition \u2014 ${seaState.state}`,
      description: 'Significant wave height, period and direction at the station.',
      statValue: `${wave.periodSec.toFixed(1)}`,
      statLabel: 'Period (s)',
    }),
    el('div', {
      class: 'detail-grid',
      children: [
        detailRow('Wave Height', 'tsunami', `${wave.heightM.toFixed(1)} m`),
        detailRow('Wave Period', 'stopwatch', `${wave.periodSec.toFixed(1)} s`),
        detailRow('Direction', 'compass', `${wave.directionLabel} (${wave.directionDeg}\u00b0)`),
      ],
    }),
  );
  detailRoot.append(card);

  noteRoot.innerHTML = '';
  const note = el('div', { class: 'impact-notes enter-up', attrs: { style: 'grid-template-columns:1fr' } });
  note.append(impactNote({ variant: 'happens', iconName: 'binoculars', label: 'Patrol Note', text: seaState.note }));
  noteRoot.append(note);
}

load();
