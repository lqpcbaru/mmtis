/**
 * trendService.js
 * Builds a day-by-day series for the Trends page (Moon Cycle / Fishing
 * Activity / Marine Score / Weather Trend charts).
 *
 * WHAT'S REAL vs ILLUSTRATIVE, explicitly:
 *   - Moon illumination, phase and spring/neap regime: real astronomy
 *     (utils/moonMath.js), identical math to the rest of the app. No
 *     approximation here at all.
 *   - Tidal range: a smooth curve derived from real moon age — spring
 *     tides (larger range) peak at new/full moon, neap tides (smaller
 *     range) at the quarters, with the correct ~14.77-day half-cycle.
 *   - Wind/wave/weather: Tide/Weather/Wind/Wave services only return a
 *     single "right now" reading (there's no historical/forecast series
 *     wired yet), so each day applies a small deterministic sinusoidal
 *     perturbation to TODAY's live baseline reading. This is clearly
 *     captioned as illustrative wherever it's charted — it will become a
 *     real forecast series the day these services are extended to return
 *     multi-day data (Open-Meteo already supports up to 16 forecast days;
 *     this file is where that upgrade would plug in).
 *   - Fishing Activity Score / Marine Intelligence Score: computed for
 *     real, per day, by the same intelligenceEngine.js used everywhere
 *     else in the app — nothing about the scoring itself is faked, only
 *     some of its day-to-day inputs are.
 */

import {
  getMoonSnapshot, getTideRegimeForAge, SYNODIC_MONTH_DAYS,
} from '../utils/moonMath.js';
import { runIntelligenceEngine } from './intelligenceEngine.js';
import { clamp } from '../utils/scoring.js';

const SPRING_RANGE_M = 1.9;
const NEAP_RANGE_M = 0.9;
const RANGE_MID = (SPRING_RANGE_M + NEAP_RANGE_M) / 2;
const RANGE_AMPLITUDE = (SPRING_RANGE_M - NEAP_RANGE_M) / 2;
const CURRENT_TO_RANGE_RATIO = 0.856; // matches the Phase 1 baseline (1.6 kts / 1.87 m)

function tidalRangeForAge(age) {
  const angle = (4 * Math.PI * age) / SYNODIC_MONTH_DAYS; // two spring/neap cycles per lunar month
  return RANGE_MID + RANGE_AMPLITUDE * Math.cos(angle);
}

function perturb(baseline, amplitude, phase, dayIndex) {
  return baseline + amplitude * Math.sin(dayIndex * 0.5 + phase);
}

/**
 * @param {object} opts
 * @param {object} opts.weatherBaseline  today's live fetchWeather() result
 * @param {object} opts.windBaseline     today's live fetchWind() result
 * @param {object} opts.waveBaseline     today's live fetchWave() result
 * @param {Date}   [opts.centerDate]
 * @param {number} [opts.daysBack]
 * @param {number} [opts.daysForward]
 */
export function buildTrendSeries({
  weatherBaseline, windBaseline, waveBaseline, centerDate = new Date(), daysBack = 14, daysForward = 14,
}) {
  const series = [];

  for (let offset = -daysBack; offset <= daysForward; offset++) {
    const date = new Date(centerDate);
    date.setDate(date.getDate() + offset);

    const moon = getMoonSnapshot(date);
    const tidalRangeM = tidalRangeForAge(moon.age);
    const tide = {
      regime: getTideRegimeForAge(moon.age),
      trend: 'rising',
      tidalRangeM,
      currentStrengthKts: tidalRangeM * CURRENT_TO_RANGE_RATIO,
    };

    const weather = {
      temperatureC: perturb(weatherBaseline.temperatureC, 1.5, 0, offset),
      rainProbabilityPct: clamp(perturb(weatherBaseline.rainProbabilityPct, 15, 1, offset), 0, 100),
      visibilityKm: clamp(perturb(weatherBaseline.visibilityKm, 1, 3, offset), 2, 15),
    };
    const wind = { speedKts: clamp(perturb(windBaseline.speedKts, 3, 2, offset), 0, 40) };
    const wave = { heightM: clamp(perturb(waveBaseline.heightM, 0.3, 0.5, offset), 0.1, 4) };

    const { marineIntelligence, fishingActivity } = runIntelligenceEngine({
      moon, tide, weather, wind, wave,
    });

    series.push({
      date, offset, moon, tide, weather, wind, wave, marineIntelligence, fishingActivity,
    });
  }

  return series;
}
