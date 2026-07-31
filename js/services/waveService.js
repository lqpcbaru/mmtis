/**
 * waveService.js
 * Live sea-state data via Open-Meteo's free Marine Weather API — a
 * separate host (marine-api.open-meteo.com) and product from the regular
 * Forecast API, confirmed against open-meteo.com/en/docs/marine-weather-api.
 * No API key required.
 *
 * Falls back to a static offline snapshot if the network call fails.
 *
 * @param {number} lat
 * @param {number} lon
 * @param {Date}   [date]
 */
import { fetchJSON } from '../utils/http.js';
import { degreesToCompassLabel } from '../utils/geo.js';
import { classifySeaState } from '../data/moduleContent.js';

const OFFLINE_FALLBACK = {
  heightM: 0.8,
  periodSec: 6.2,
  directionDeg: 70,
  directionLabel: 'ENE',
  seaState: 'Slight',
  source: 'offline-fallback',
};

export async function fetchWave(lat, lon, date = new Date()) {
  try {
    const url = 'https://marine-api.open-meteo.com/v1/marine'
      + `?latitude=${lat}&longitude=${lon}`
      + '&current=wave_height,wave_direction,wave_period'
      + '&length_unit=metric&timezone=auto';
    const data = await fetchJSON(url);
    const heightM = data.current.wave_height;
    const directionDeg = Math.round(data.current.wave_direction);

    return {
      heightM,
      periodSec: data.current.wave_period,
      directionDeg,
      directionLabel: degreesToCompassLabel(directionDeg),
      seaState: classifySeaState(heightM).state,
      updatedAt: new Date().toISOString(),
      source: 'open-meteo-marine',
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[waveService] live fetch failed, using offline fallback:', err.message);
    return { ...OFFLINE_FALLBACK, updatedAt: date.toISOString() };
  }
}
