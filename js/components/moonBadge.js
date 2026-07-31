import { el } from '../utils/dom.js';

/**
 * moonBadge.js
 * Renders an accurate lit-disc moon icon from an illumination fraction and
 * waxing/waning state, using the standard two-overlapping-circles technique:
 * a light disc, clipped, with a shadow disc offset horizontally on top of it.
 * offset magnitude 0 → fully dark (new); offset magnitude 2R → fully light (full).
 * The clip radius R is fixed at 32 in an 84×84 viewBox so the badge scales
 * cleanly at both the small (bridge strip) and large (dashboard card) sizes.
 */

let uid = 0;

/**
 * @param {object} opts
 * @param {number} opts.illumination  0–1
 * @param {boolean} opts.waxing
 * @param {boolean} [opts.large]
 */
export function createMoonBadge({ illumination, waxing, large = false }) {
  uid += 1;
  const clipId = `moon-clip-${uid}`;
  const R = 32;
  const cx = 42;
  const cy = 42;
  const dx = (waxing ? -1 : 1) * 2 * R * Math.max(0, Math.min(1, illumination));

  const wrapper = el('div', { class: `moon-badge${large ? ' moon-badge--lg' : ''}` });
  wrapper.innerHTML = `
    <svg viewBox="0 0 84 84" role="img" aria-label="Moon ${Math.round(illumination * 100)} percent illuminated, ${waxing ? 'waxing' : 'waning'}">
      <defs>
        <clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${R}"></circle></clipPath>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="var(--c-moonlight)"></circle>
      <g clip-path="url(#${clipId})">
        <circle cx="${(cx + dx).toFixed(2)}" cy="${cy}" r="${R}" fill="var(--c-abyss-900)"></circle>
      </g>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="1"></circle>
    </svg>
  `;
  return wrapper;
}
