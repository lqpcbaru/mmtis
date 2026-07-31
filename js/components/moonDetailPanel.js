import { el } from '../utils/dom.js';
import { MOON_PHASES, SYNODIC_MONTH_DAYS, getIllumination } from '../utils/moonMath.js';
import { MOON_PHASE_CONTENT } from '../data/moonPhaseContent.js';
import { detailRow, detailHead } from './moduleDetail.js';

/**
 * moonDetailPanel.js
 * Renders the full detail card for a selected phase:
 * Description, Hijri Day, Moon Illumination, Tide Type, Current Strength,
 * Fishing Notes, Enforcement Notes, Recommended Patrol Strategy.
 */

export function renderMoonDetail(container, phaseKey) {
  const index = MOON_PHASES.findIndex((p) => p.key === phaseKey);
  const phase = MOON_PHASES[index];
  const content = MOON_PHASE_CONTENT[phaseKey];
  const age = (index * SYNODIC_MONTH_DAYS) / 8;
  const illumination = getIllumination(age);

  container.innerHTML = '';

  const card = el('div', { class: 'module-detail glass-card enter-up' });

  card.append(
    detailHead({
      title: phase.name,
      description: content.description,
      statValue: `${Math.round(illumination * 100)}%`,
      statLabel: 'Illumination',
    }),
    el('div', {
      class: 'detail-grid',
      children: [
        detailRow('Hijri Day', 'calendar-week', content.hijriDayRange),
        detailRow('Tide Type', 'water', content.tideType),
        detailRow('Current Strength', 'wind', content.currentStrength),
      ],
    }),
    detailRow('Fishing Notes', 'life-preserver', content.fishingNotes),
    detailRow('Enforcement Notes', 'shield-check', content.enforcementNotes),
    detailRow('Recommended Patrol Strategy', 'compass', content.patrolStrategy),
  );

  container.append(card);
}
