/**
 * moonMath.js
 * Deterministic moon-phase calculation based on the mean synodic month.
 * No external API required — this is pure astronomical arithmetic, accurate
 * to within roughly a day, which is sufficient for fisheries intelligence
 * purposes (tide behaviour tracks the synodic cycle, not exact optical phase).
 *
 * Reused by:
 *  - components/bridgeStrip.js and moonBadge.js (Phase 1, today's snapshot)
 *  - the interactive Moon Wheel (Phase 2, all 8 phases + date scrubbing)
 */

const SYNODIC_MONTH_DAYS = 29.530588861;
// A known new moon reference instant (UTC): 6 Jan 2000, 18:14
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);

export const MOON_PHASES = [
  { key: 'new', name: 'New Moon', icon: 'moon' },
  { key: 'waxing-crescent', name: 'Waxing Crescent', icon: 'moon' },
  { key: 'first-quarter', name: 'First Quarter', icon: 'moon' },
  { key: 'waxing-gibbous', name: 'Waxing Gibbous', icon: 'moon' },
  { key: 'full', name: 'Full Moon', icon: 'moon-fill' },
  { key: 'waning-gibbous', name: 'Waning Gibbous', icon: 'moon' },
  { key: 'last-quarter', name: 'Last Quarter', icon: 'moon' },
  { key: 'waning-crescent', name: 'Waning Crescent', icon: 'moon' },
];

/**
 * Compute the moon's age (days since the last new moon, 0–29.53) for a date.
 */
export function getMoonAge(date = new Date()) {
  const diffDays = (date.getTime() - REFERENCE_NEW_MOON) / 86400000;
  const age = diffDays % SYNODIC_MONTH_DAYS;
  return age < 0 ? age + SYNODIC_MONTH_DAYS : age;
}

/**
 * Illuminated fraction of the moon's disc, 0 (new) → 1 (full) → 0 (new).
 */
export function getIllumination(age = getMoonAge()) {
  return (1 - Math.cos((2 * Math.PI * age) / SYNODIC_MONTH_DAYS)) / 2;
}

/** True while the illuminated fraction is increasing (new → full). */
export function isWaxing(age = getMoonAge()) {
  return age < SYNODIC_MONTH_DAYS / 2;
}

/** Map a moon age in days to one of the 8 named phases. */
export function getPhaseForAge(age = getMoonAge()) {
  const segment = SYNODIC_MONTH_DAYS / 8;
  const index = Math.floor(((age + segment / 2) % SYNODIC_MONTH_DAYS) / segment) % 8;
  return MOON_PHASES[index];
}

/** Classify the tide regime (spring vs neap) for a given moon age in days. */
export function getTideRegimeForAge(age = getMoonAge()) {
  const distanceToSpringPoint = Math.min(
    age,
    Math.abs(age - SYNODIC_MONTH_DAYS / 2),
    Math.abs(age - SYNODIC_MONTH_DAYS),
  );
  return distanceToSpringPoint < SYNODIC_MONTH_DAYS / 4 ? 'spring' : 'neap';
}

/** Convenience: full snapshot for "today" (or a supplied date). */
export function getMoonSnapshot(date = new Date()) {
  const age = getMoonAge(date);
  const illumination = getIllumination(age);
  const phase = getPhaseForAge(age);
  const waxing = isWaxing(age);
  const tideRegime = getTideRegimeForAge(age);
  return { age, illumination, phase, waxing, tideRegime };
}

export { SYNODIC_MONTH_DAYS };

const PRINCIPAL_POINTS = [
  { key: 'new', label: 'New Moon', fraction: 0 },
  { key: 'first-quarter', label: 'First Quarter', fraction: 0.25 },
  { key: 'full', label: 'Full Moon', fraction: 0.5 },
  { key: 'last-quarter', label: 'Last Quarter', fraction: 0.75 },
];

/**
 * If a given moon age falls within `thresholdDays` of one of the 4 principal
 * phase moments (new / first quarter / full / last quarter), return that
 * point plus how close it is; otherwise return null. Used by the Hijri
 * Timeline to mark which calendar days are the "headline" phase days.
 */
export function getPrincipalPhaseForAge(age = getMoonAge(), thresholdDays = 0.55) {
  let closest = null;
  let closestDistance = Infinity;
  for (const point of PRINCIPAL_POINTS) {
    const target = point.fraction * SYNODIC_MONTH_DAYS;
    let distance = Math.abs(age - target);
    distance = Math.min(distance, SYNODIC_MONTH_DAYS - distance); // wrap around the cycle
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = point;
    }
  }
  return closestDistance <= thresholdDays ? { ...closest, distance: closestDistance } : null;
}

/**
 * Build an SVG path/mask pair that renders a realistic lit terminator for a
 * given illumination fraction + waxing state, used by moonBadge.js.
 * Returns markup for a <mask> circle+ellipse combination.
 */
export function buildTerminatorMaskId(prefix, illumination, waxing) {
  return `${prefix}-term-${Math.round(illumination * 100)}-${waxing ? 'wax' : 'wan'}`;
}
