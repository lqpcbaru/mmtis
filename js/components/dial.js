import { el } from '../utils/dom.js';
import { bandLabel } from '../utils/scoring.js';

/**
 * dial.js
 * The dashboard's signature instrument: a glowing radial gauge that reads
 * the Marine Intelligence Score. The same primitive is reused at smaller
 * scale wherever a single 0–100 value needs an at-a-glance read (e.g. the
 * Fishing Activity card). Band → colour mapping lives here (it's a styling
 * concern); band → label lives in utils/scoring.js so the intelligence
 * engine can use it too without importing UI code.
 */

const BAND_COLORS = {
  'very-low': 'var(--c-band-very-low)',
  low: 'var(--c-band-low)',
  moderate: 'var(--c-band-moderate)',
  high: 'var(--c-band-high)',
  'very-high': 'var(--c-band-very-high)',
};

const RADIUS = 92;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * @param {object} opts
 * @param {number} opts.value  0–100
 * @param {string} opts.band   very-low | low | moderate | high | very-high
 * @param {number} [opts.size] pixel size of the dial (default 220)
 */
export function createDial({ value, band, size = 220 }) {
  const color = BAND_COLORS[band] || BAND_COLORS.moderate;
  const offset = CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, value)) / 100);

  const wrapper = el('div', { class: 'dial', attrs: { style: `width:${size}px;height:${size}px` } });

  wrapper.innerHTML = `
    <svg viewBox="0 0 220 220" role="img" aria-label="Marine Intelligence Score ${value} out of 100, ${bandLabel(band)}">
      <circle class="dial__track" cx="110" cy="110" r="${RADIUS}"></circle>
      <circle
        class="dial__progress dial__progress--glow"
        cx="110" cy="110" r="${RADIUS}"
        style="stroke:${color}; color:${color};
               stroke-dasharray:${CIRCUMFERENCE};
               stroke-dashoffset:${CIRCUMFERENCE};"
      ></circle>
    </svg>
    <div class="dial__center">
      <span class="dial__value mono">${Math.round(value)}</span>
      <span class="dial__unit">/ 100</span>
    </div>
  `;

  // Animate the sweep-in on next frame so the CSS transition actually fires.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const progress = wrapper.querySelector('.dial__progress');
      if (progress) progress.style.strokeDashoffset = String(offset);
    });
  });

  return wrapper;
}

export { bandLabel };

export function bandPill(band) {
  return el('span', {
    class: `band-pill band-pill--${band}`,
    attrs: { style: `color:${BAND_COLORS[band] || BAND_COLORS.moderate}` },
    children: [bandLabel(band)],
  });
}
