/**
 * tidePage.js
 * Controller for pages/tide.html (Phase 3 — Tide module).
 * Fetches today's tide snapshot, renders the illustrative curve, the
 * detail grid (Current/High/Low/Next/Range/Regime), and the
 * What happens / Fishing impact / Enforcement impact triplet for whichever
 * regime (spring or neap) is currently in effect.
 */

import { qs, el } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { createTideCurve } from '../components/tideCurve.js';
import { detailRow, detailHead, impactNote } from '../components/moduleDetail.js';
import { fetchTide } from '../services/tideService.js';
import { mockStationLocation } from '../data/mockData.js';
import { TIDE_REGIME_CONTENT } from '../data/moduleContent.js';

const navRoot = qs('#nav-root');
const curveRoot = qs('#tide-curve-root');
const detailRoot = qs('#tide-detail-root');
const impactRoot = qs('#tide-impact-root');

navRoot.append(createNavBar({ active: 'tide', basePath: '../' }));

async function load() {
  const { lat, lon } = mockStationLocation;
  const tide = await fetchTide(lat, lon, new Date());
  const regimeContent = TIDE_REGIME_CONTENT[tide.regime];

  renderCurve(tide);
  renderDetail(tide, regimeContent);
  renderImpact(regimeContent);
}

function renderCurve(tide) {
  curveRoot.innerHTML = '';
  const card = el('div', { class: 'glass-card enter-up', attrs: { style: 'padding:var(--sp-6)' } });
  card.append(
    el('div', { class: 'section-eyebrow', children: ['24-Hour Tide Curve'] }),
    createTideCurve(tide),
  );
  curveRoot.append(card);
}

function renderDetail(tide, regimeContent) {
  detailRoot.innerHTML = '';
  const card = el('div', { class: 'module-detail glass-card enter-up' });
  card.append(
    detailHead({
      title: `${regimeContent.label} \u2014 ${tide.trend[0].toUpperCase()}${tide.trend.slice(1)}`,
      description: 'Current water level and short-range tide picture for the station.',
      statValue: tide.currentHeightM.toFixed(2),
      statLabel: 'Current Height (m)',
    }),
    el('div', {
      class: 'detail-grid',
      children: [
        detailRow('High Tide', 'arrow-up-circle', `${tide.highTide.time} \u00b7 ${tide.highTide.heightM.toFixed(2)} m`),
        detailRow('Low Tide', 'arrow-down-circle', `${tide.lowTide.time} \u00b7 ${tide.lowTide.heightM.toFixed(2)} m`),
        detailRow('Next Tide', 'skip-forward-circle', `${tide.nextTide.type} \u00b7 ${tide.nextTide.time}`),
        detailRow('Tidal Range', 'arrows-vertical', `${tide.tidalRangeM.toFixed(2)} m`),
        detailRow('Regime', 'water', regimeContent.label),
        detailRow('Current Strength', 'wind', `${tide.currentStrengthKts.toFixed(1)} kts, set ${tide.currentSetLabel}`),
      ],
    }),
  );
  detailRoot.append(card);
}

function renderImpact(regimeContent) {
  impactRoot.innerHTML = '';
  const wrap = el('div', { class: 'impact-notes enter-up' });
  wrap.append(
    impactNote({ variant: 'happens', iconName: 'info-circle', label: 'What Happens', text: regimeContent.whatHappens }),
    impactNote({ variant: 'fishing', iconName: 'life-preserver', label: 'Fishing Impact', text: regimeContent.fishingImpact }),
    impactNote({ variant: 'enforcement', iconName: 'shield-check', label: 'Enforcement Impact', text: regimeContent.enforcementImpact }),
  );
  impactRoot.append(wrap);
}

load();
