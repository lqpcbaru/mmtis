import { el } from '../utils/dom.js';
import { createMoonBadge } from './moonBadge.js';
import { MOON_PHASES, SYNODIC_MONTH_DAYS, getIllumination } from '../utils/moonMath.js';

/**
 * moonWheel.js
 * Renders the 8 moon phases as clickable nodes positioned evenly around a
 * circle (classic "rotate, translate out, rotate back" placement so the
 * node markup itself stays upright). The wheel's center shows today's live
 * phase. Selecting a node fires `onSelect(phaseKey)` — the page controller
 * (js/pages/moonPage.js) uses that to update the detail panel.
 */

const WHEEL_RADIUS_PX = 132;

/**
 * @param {object} opts
 * @param {string} opts.activeKey     currently selected phase key
 * @param {object} opts.today         { phase, illumination, waxing } snapshot for the center display
 * @param {(key:string)=>void} opts.onSelect
 */
export function createMoonWheel({ activeKey, today, onSelect }) {
  const wheel = el('div', { class: 'moon-wheel' });

  const ring = el('div', { class: 'moon-wheel__ring' });

  MOON_PHASES.forEach((phase, index) => {
    const angle = index * 45 - 90; // start at 12 o'clock, go clockwise
    const age = (index * SYNODIC_MONTH_DAYS) / 8;
    const illumination = getIllumination(age);
    const waxing = index < 4;

    const node = el('button', {
      class: `moon-wheel__node${phase.key === activeKey ? ' moon-wheel__node--active' : ''}`,
      attrs: {
        type: 'button',
        style: `transform: rotate(${angle}deg) translate(${WHEEL_RADIUS_PX}px) rotate(${-angle}deg);`,
        'aria-pressed': phase.key === activeKey ? 'true' : 'false',
      },
    });
    node.append(
      createMoonBadge({ illumination, waxing }),
      el('span', { class: 'moon-wheel__node-label', children: [phase.name] }),
    );
    node.addEventListener('click', () => onSelect(phase.key));
    ring.append(node);
  });

  const center = el('div', {
    class: 'moon-wheel__center',
    children: [
      createMoonBadge({ illumination: today.illumination, waxing: today.waxing, large: true }),
      el('span', { class: 'moon-wheel__center-label', children: ['Today'] }),
      el('span', { class: 'moon-wheel__center-phase', children: [today.phase.name] }),
    ],
  });

  wheel.append(ring, center);
  return wheel;
}
