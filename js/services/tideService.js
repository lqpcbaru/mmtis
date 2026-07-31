/**
 * tideService.js
 * Tide data with a three-tier strategy, same honest pattern established
 * for AIS in Phase 2 (aisService.js):
 *
 *   1. WORLD_TIDES_API_KEY configured -> WorldTides API v3 (worldtides.info),
 *      chart-datum-referenced extremes from an authoritative provider. This
 *      is what a government deployment should switch to for operational
 *      accuracy — sign up, paste the key in, nothing else changes.
 *   2. No key -> Open-Meteo Marine's free, no-key `sea_level_height_msl`
 *      series (confirmed against open-meteo.com/en/docs/marine-weather-api).
 *      We pull a 48h window and find the local max/min ourselves to get an
 *      approximate high/low tide. Open-Meteo's own docs caution this is
 *      referenced to global mean sea level (not a harbour chart datum) and
 *      "not suitable for coastal navigation" — so this tier is clearly
 *      labelled as an approximation, not an operational tide table.
 *   3. Network failure (offline demo, etc.) -> static offline fallback.
 *
 * In every tier, the spring/neap REGIME is computed from real moon-age
 * astronomy (utils/moonMath.js), not sourced from either API — the moon
 * phase driving the tide is deterministic and doesn't need a network call.
 *
 * @param {number} lat
 * @param {number} lon
 * @param {Date}   [date]
 */
import { fetchJSON } from '../utils/http.js';
import { degreesToCompassLabel } from '../utils/geo.js';
import { getMoonAge, getTideRegimeForAge } from '../utils/moonMath.js';

// TODO (deployment): paste a real worldtides.info key here (or inject via
// build-time config) to switch this service onto authoritative, chart-datum
// tide tables. Left blank ships the free Open-Meteo approximation tier.
const WORLD_TIDES_API_KEY = '';

const OFFLINE_FALLBACK = {
  currentHeightM: 1.42,
  trend: 'rising',
  highTide: { time: '15:42', heightM: 2.31 },
  lowTide: { time: '09:18', heightM: 0.44 },
  nextTide: { type: 'High', time: '15:42', heightM: 2.31 },
  tidalRangeM: 1.87,
  currentStrengthKts: 1.6,
  currentSetDeg: 128,
  currentSetLabel: 'SE',
  source: 'offline-fallback',
};

function localTimeLabel(isoLocal) {
  return isoLocal.slice(11, 16); // "YYYY-MM-DDTHH:MM..." -> "HH:MM"
}

/** Find the index of the max and min value within a window around nowIndex. */
function findHighLow(values, nowIndex, hoursBack = 12, hoursForward = 30) {
  const start = Math.max(0, nowIndex - hoursBack);
  const end = Math.min(values.length - 1, nowIndex + hoursForward);
  let maxIndex = start;
  let minIndex = start;
  for (let i = start; i <= end; i++) {
    if (values[i] > values[maxIndex]) maxIndex = i;
    if (values[i] < values[minIndex]) minIndex = i;
  }
  return { maxIndex, minIndex };
}

async function fetchFromOpenMeteoMarine(lat, lon) {
  const url = 'https://marine-api.open-meteo.com/v1/marine'
    + `?latitude=${lat}&longitude=${lon}`
    + '&current=sea_level_height_msl,ocean_current_velocity,ocean_current_direction'
    + '&hourly=sea_level_height_msl'
    + '&past_hours=12&forecast_hours=30&timezone=auto';
  const data = await fetchJSON(url);

  const series = data.hourly.sea_level_height_msl;
  const times = data.hourly.time;
  const nowIndex = Math.max(0, times.indexOf(data.current.time));
  const { maxIndex, minIndex } = findHighLow(series, nowIndex);

  const currentHeightM = data.current.sea_level_height_msl;
  const trendDelta = series[Math.min(nowIndex + 1, series.length - 1)] - currentHeightM;
  const trend = Math.abs(trendDelta) < 0.03 ? 'slack' : trendDelta > 0 ? 'rising' : 'falling';

  const upcoming = [
    { type: 'High', index: maxIndex, heightM: series[maxIndex] },
    { type: 'Low', index: minIndex, heightM: series[minIndex] },
  ]
    .filter((t) => t.index >= nowIndex)
    .sort((a, b) => a.index - b.index);
  const next = upcoming[0] || { type: 'High', index: maxIndex, heightM: series[maxIndex] };

  const directionDeg = Math.round(data.current.ocean_current_direction ?? 0);
  const age = getMoonAge();

  return {
    currentHeightM,
    trend,
    highTide: { time: localTimeLabel(times[maxIndex]), heightM: series[maxIndex] },
    lowTide: { time: localTimeLabel(times[minIndex]), heightM: series[minIndex] },
    nextTide: { type: next.type, time: localTimeLabel(times[next.index]), heightM: next.heightM },
    tidalRangeM: series[maxIndex] - series[minIndex],
    regime: getTideRegimeForAge(age),
    currentStrengthKts: (data.current.ocean_current_velocity ?? 0) * 0.539957, // km/h -> kts
    currentSetDeg: directionDeg,
    currentSetLabel: degreesToCompassLabel(directionDeg),
    updatedAt: new Date().toISOString(),
    source: 'open-meteo-marine-approx',
  };
}

async function fetchFromWorldTides(lat, lon, date) {
  const isoDate = date.toISOString().slice(0, 10);
  const url = `https://www.worldtides.info/api/v3?heights&extremes&date=${isoDate}&days=1&lat=${lat}&lon=${lon}&key=${WORLD_TIDES_API_KEY}`;
  const data = await fetchJSON(url);

  const now = Date.now() / 1000;
  const heights = data.heights || [];
  const closest = heights.reduce(
    (best, h) => (Math.abs(h.dt - now) < Math.abs(best.dt - now) ? h : best),
    heights[0] || { dt: now, height: OFFLINE_FALLBACK.currentHeightM },
  );
  const closestIndex = heights.indexOf(closest);
  const nextSample = heights[closestIndex + 1];
  const trend = !nextSample ? 'slack' : nextSample.height > closest.height ? 'rising' : nextSample.height < closest.height ? 'falling' : 'slack';

  const extremes = data.extremes || [];
  const highs = extremes.filter((e) => e.type === 'High');
  const lows = extremes.filter((e) => e.type === 'Low');
  const upcoming = extremes.filter((e) => e.dt >= now).sort((a, b) => a.dt - b.dt)[0];
  const age = getMoonAge();

  const fmt = (dt) => new Date(dt * 1000).toISOString().slice(11, 16);

  return {
    currentHeightM: closest.height,
    trend,
    highTide: highs[0] ? { time: fmt(highs[0].dt), heightM: highs[0].height } : OFFLINE_FALLBACK.highTide,
    lowTide: lows[0] ? { time: fmt(lows[0].dt), heightM: lows[0].height } : OFFLINE_FALLBACK.lowTide,
    nextTide: upcoming ? { type: upcoming.type, time: fmt(upcoming.dt), heightM: upcoming.height } : OFFLINE_FALLBACK.nextTide,
    tidalRangeM: highs[0] && lows[0] ? highs[0].height - lows[0].height : OFFLINE_FALLBACK.tidalRangeM,
    regime: getTideRegimeForAge(age),
    currentStrengthKts: OFFLINE_FALLBACK.currentStrengthKts, // WorldTides doesn't provide current speed
    currentSetDeg: OFFLINE_FALLBACK.currentSetDeg,
    currentSetLabel: OFFLINE_FALLBACK.currentSetLabel,
    updatedAt: new Date().toISOString(),
    source: 'worldtides',
  };
}

export async function fetchTide(lat, lon, date = new Date()) {
  try {
    if (WORLD_TIDES_API_KEY) {
      return await fetchFromWorldTides(lat, lon, date);
    }
    return await fetchFromOpenMeteoMarine(lat, lon);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[tideService] live fetch failed, using offline fallback:', err.message);
    return { ...OFFLINE_FALLBACK, updatedAt: date.toISOString() };
  }
}
