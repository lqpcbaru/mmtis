/**
 * dateUtils.js
 * Gregorian date formatting used across the dashboard.
 * Hijri conversion is intentionally NOT implemented here — it is owned by
 * js/services/hijriService.js and lands in full in Phase 2 (Hijri Timeline
 * module), where it also needs to power the interactive calendar, not just
 * a single label.
 */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Format a Date as e.g. "Saturday, 25 July 2026". */
export function formatGregorianLong(date = new Date()) {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Format a Date as e.g. "14:32" (24-hour, zero-padded). */
export function formatTime(date = new Date()) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/** Format a Date as a short instrument-panel timestamp, e.g. "25 JUL, 14:32". */
export function formatStamp(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0');
  const mon = MONTHS[date.getMonth()].slice(0, 3).toUpperCase();
  return `${day} ${mon}, ${formatTime(date)}`;
}
