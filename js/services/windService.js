/**
 * windService.js
 * Live wind data via Open-Meteo's free Forecast API (same provider as
 * weatherService.js, separate call per the spec's "one file per data
 * domain" requirement). `wind_speed_unit=kn` asks Open-Meteo to return
 * speeds already in knots, matching this app's convention throughout.
 *
 * Falls back to a static offline snapshot if the network call fails.
 *
 * @param {number} lat
 * @param {number} lon
 * @param {Date}   [date]
 */
import { fetchJSON } from '../utils/http.js';
import { degreesToCompassLabel } from '../utils/geo.js';
import { classifyBeaufort } from '../data/moduleContent.js';

const OFFLINE_FALLBACK = {
  speedKts: 12,
  gustKts: 18,
  directionDeg: 62,
  directionLabel: 'ENE',
  beaufort: 4,
  source: 'offline-fallback',
};

export async function fetchWind(lat, lon, date = new Date()) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast'
      + `?latitude=${lat}&longitude=${lon}`
      + '&current=wind_speed_10m,wind_direction_10m,wind_gusts_10m'
      + '&wind_speed_unit=kn&timezone=auto';
    const data = await fetchJSON(url);
    const speedKts = data.current.wind_speed_10m;
    const directionDeg = Math.round(data.current.wind_direction_10m);

    return {
      speedKts,
      gustKts: data.current.wind_gusts_10m,
      directionDeg,
      directionLabel: degreesToCompassLabel(directionDeg),
      beaufort: classifyBeaufort(speedKts).force,
      updatedAt: new Date().toISOString(),
      source: 'open-meteo',
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[windService] live fetch failed, using offline fallback:', err.message);
    return { ...OFFLINE_FALLBACK, updatedAt: date.toISOString() };
  }
}
