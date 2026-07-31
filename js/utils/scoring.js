/**
 * scoring.js
 * Tiny shared helpers for any 0–100 score in the app (Marine Intelligence
 * Score, Fishing Activity Score, and any future score). Centralising the
 * band thresholds means the dial, the dashboard cards and the intelligence
 * engine can never disagree about what counts as "High" vs "Moderate".
 */

export function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

/** Map a 0–100 score to one of the 5 standard bands. */
export function scoreToBand(score) {
  if (score < 20) return 'very-low';
  if (score < 40) return 'low';
  if (score < 60) return 'moderate';
  if (score < 80) return 'high';
  return 'very-high';
}

const BAND_LABELS = {
  'very-low': 'Very Low',
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  'very-high': 'Very High',
};

/** Human-readable label for a band key. */
export function bandLabel(band) {
  return BAND_LABELS[band] || 'Moderate';
}

/**
 * Literal hex values mirroring the --c-band-* custom properties in
 * styles/variables.css. Canvas/SVG contexts that can't resolve CSS
 * variables (Leaflet vector layers, Chart.js) use these instead — kept
 * here, next to bandLabel, so the two never drift out of sync silently.
 */
const BAND_HEX = {
  'very-low': '#4a8fe0',
  low: '#52d68a',
  moderate: '#ffb648',
  high: '#ff9a4d',
  'very-high': '#ff5f5f',
};

export function bandHexColor(band) {
  return BAND_HEX[band] || BAND_HEX.moderate;
}
