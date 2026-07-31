import { el } from '../utils/dom.js';

/**
 * compass.js
 * Small SVG compass rose used inside the Wind instrument card. The needle
 * rotates to the live wind bearing; cardinal ticks are drawn programmatically
 * so the component works at any size without pre-baked artwork.
 */

const CARDINALS = [
  { label: 'N', deg: 0 }, { label: 'E', deg: 90 },
  { label: 'S', deg: 180 }, { label: 'W', deg: 270 },
];

/**
 * @param {object} opts
 * @param {number} opts.directionDeg  0–360, meteorological bearing wind blows FROM
 */
export function createCompass({ directionDeg = 0 }) {
  const wrapper = el('div', { class: 'compass' });

  const ticks = Array.from({ length: 16 }, (_, i) => {
    const angle = (i * 360) / 16;
    const isMajor = i % 4 === 0;
    const r1 = isMajor ? 30 : 34;
    const rad = (angle * Math.PI) / 180;
    const x1 = 42 + r1 * Math.sin(rad);
    const y1 = 42 - r1 * Math.cos(rad);
    const x2 = 42 + 38 * Math.sin(rad);
    const y2 = 42 - 38 * Math.cos(rad);
    return `<line class="compass__tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${isMajor ? 1.5 : 1}"/>`;
  }).join('');

  const cardinals = CARDINALS.map(({ label, deg }) => {
    const rad = (deg * Math.PI) / 180;
    const x = 42 + 24 * Math.sin(rad);
    const y = 42 - 24 * Math.cos(rad) + 2.5;
    return `<text class="compass__cardinal" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${label}</text>`;
  }).join('');

  wrapper.innerHTML = `
    <svg viewBox="0 0 84 84" role="img" aria-label="Wind direction ${directionDeg} degrees">
      <circle class="compass__ring" cx="42" cy="42" r="40"></circle>
      ${ticks}
      ${cardinals}
      <line class="compass__needle" x1="42" y1="42" x2="42" y2="14"
            transform="rotate(${directionDeg} 42 42)"></line>
      <circle class="compass__hub" cx="42" cy="42" r="3"></circle>
    </svg>
  `;

  return wrapper;
}
