/**
 * geo.js
 * Small geographic helpers shared by any service that receives a bearing in
 * degrees from a live API (wind direction, wave direction, ocean current
 * set) and needs a human-readable compass label to match the rest of the
 * UI, which was previously always given a pre-labelled mock.
 */

const COMPASS_POINTS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

/** Convert a bearing in degrees (0-360) to a 16-point compass label. */
export function degreesToCompassLabel(deg) {
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS[index];
}
