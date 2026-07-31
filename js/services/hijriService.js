/**
 * hijriService.js
 * Live Hijri conversion via the free, no-key Aladhan API
 * (api.aladhan.com/v1/gToH/{DD-MM-YYYY}), confirmed against Aladhan's
 * published documentation before wiring. Falls back to a local tabular
 * approximation (unchanged from Phase 1/2) if the network call fails, so
 * the Moon Wheel / Hijri Timeline / dashboard never lose their Hijri date
 * just because a request timed out.
 */
import { fetchJSON } from '../utils/http.js';

const HIJRI_MONTHS = [
  'Muharram', "Safar", "Rabi' al-Awwal", "Rabi' al-Thani",
  'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', "Sha'ban",
  'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah',
];

/** Rough Gregorian -> Hijri approximation, used only if the live call fails. */
function approximateHijri(date) {
  const jd = Math.floor((date.getTime() / 86400000) + 2440587.5);
  const daysSinceEpoch = jd - 1948440 + 10;
  const cycles = Math.floor(daysSinceEpoch / 10631);
  let remainder = daysSinceEpoch - cycles * 10631;
  let year = 30 * cycles;
  const yearLengths = [354, 355, 354, 354, 355, 354, 354, 355, 355, 355, 354, 355, 354, 354, 355, 354, 355, 355, 354, 355, 354, 354, 355, 354, 354, 355, 354, 355, 355, 354];
  let i = 0;
  while (remainder >= yearLengths[i % 30]) {
    remainder -= yearLengths[i % 30];
    year += 1;
    i += 1;
  }
  const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
  let month = 0;
  while (remainder >= monthLengths[month]) {
    remainder -= monthLengths[month];
    month += 1;
  }
  return { year: year + 1, month, day: remainder + 1 };
}

function formatDDMMYYYY(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}-${m}-${date.getFullYear()}`;
}

/**
 * Synchronous, no-network Hijri approximation. Used by the Hijri Timeline's
 * month grid, which renders ~30 days at once — looping 30 live API calls
 * per page load would be exactly the anti-pattern Aladhan's own docs warn
 * against ("use monthly calendar endpoint for calendar views instead of
 * making daily calls"). Single-date lookups (bridge strip, Moon Wheel) are
 * low-volume and high-value, so those still go through fetchHijriDate()
 * below for live accuracy.
 */
export function getHijriApprox(date) {
  const { year, month, day } = approximateHijri(date);
  return {
    day,
    monthIndex: month,
    monthName: HIJRI_MONTHS[month],
    year,
    label: `${day} ${HIJRI_MONTHS[month]} ${year} AH`,
    source: 'local-approximation',
  };
}

export async function fetchHijriDate(date = new Date()) {
  try {
    const url = `https://api.aladhan.com/v1/gToH/${formatDDMMYYYY(date)}`;
    const data = await fetchJSON(url);
    const h = data.data.hijri;
    return {
      day: Number(h.day),
      monthIndex: h.month.number - 1,
      monthName: HIJRI_MONTHS[h.month.number - 1] || h.month.en,
      year: Number(h.year),
      label: `${h.day} ${HIJRI_MONTHS[h.month.number - 1] || h.month.en} ${h.year} AH`,
      source: 'aladhan-api',
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[hijriService] live fetch failed, using local approximation:', err.message);
    const { year, month, day } = approximateHijri(date);
    return {
      day,
      monthIndex: month,
      monthName: HIJRI_MONTHS[month],
      year,
      label: `${day} ${HIJRI_MONTHS[month]} ${year} AH`,
      source: 'local-approximation',
    };
  }
}
