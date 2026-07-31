/**
 * intelligenceEngine.js
 * Phase 4 — the Marine Intelligence Engine.
 *
 * Fuses Moon + Tide + Wind + Wave + Weather into three outputs:
 *   - Fishing Activity Score  (0-100): environmental suitability for
 *     fishing activity in general — never a claim about any specific
 *     vessel or an assertion that activity observed is unlawful.
 *   - Marine Intelligence Score (0-100): a broader "how favourable/notable
 *     are conditions right now" reading, blending fishing suitability with
 *     general marine operability (safety/navigability).
 *   - Patrol Recommendation: a level + message derived from the two scores
 *     above plus explicit hazard checks.
 *
 * DESIGN — rule-based and fully explainable on purpose. A government
 * fisheries dashboard needs "always explain WHY" (see the spec), which a
 * black-box model can't give you. Every input is turned into a labelled
 * "signal" carrying its own plain-language reason and its point
 * contribution to each score; the two scores are just weighted sums of
 * those signals, and the reasoning/factor lists are just the signals that
 * fired, sorted by how much they mattered. Extending the engine later
 * (e.g. adding an AIS vessel-density signal in Phase 5) means adding one
 * more entry to buildSignals() — nothing else needs to change.
 *
 * Every function here is a pure function of its inputs — no fetching, no
 * DOM, no globals — so it's trivial to unit test and safe to call from any
 * page controller.
 */

import { clamp, scoreToBand, bandLabel } from '../utils/scoring.js';
import { classifyBeaufort, classifySeaState } from '../data/moduleContent.js';

const FISHING_BASELINE = 50;
const OPERABILITY_BASELINE = 70;
const MARINE_SCORE_WEIGHTS = { fishing: 0.45, operability: 0.55 };

/**
 * Turn the five raw data sources into a flat list of labelled signals.
 * Each signal carries a fishing-score delta, an operability-score delta,
 * and the plain-language reason behind both. A signal with delta 0 in a
 * dimension simply doesn't move that score, but can still explain the
 * other one (e.g. strong current helps fishing but slightly hinders
 * small-craft operability).
 */
function buildSignals({ moon, tide, weather, wind, wave }) {
  const beaufort = classifyBeaufort(wind.speedKts);
  const seaState = classifySeaState(wave.heightM);
  const signals = [];

  // --- Tide regime (spring vs neap) ---------------------------------
  if (tide.regime === 'spring') {
    signals.push({
      label: 'Spring tide, active currents',
      fishingDelta: 18,
      operabilityDelta: 4,
      reason: `Spring tide regime (range ${tide.tidalRangeM.toFixed(2)} m) typically concentrates baitfish and feeding activity through the channel.`,
    });
  } else {
    signals.push({
      label: 'Neap tide, weak currents',
      fishingDelta: -12,
      operabilityDelta: 0,
      reason: `Neap tide regime (range ${tide.tidalRangeM.toFixed(2)} m) typically produces weaker, more dispersed currents.`,
    });
  }

  // --- Tide trend (rising/falling vs slack) --------------------------
  if (tide.trend === 'slack') {
    signals.push({
      label: 'Slack water',
      fishingDelta: -6,
      operabilityDelta: 3,
      reason: 'Tide is near slack water, with minimal current movement.',
    });
  } else {
    signals.push({
      label: `Tide ${tide.trend}`,
      fishingDelta: 6,
      operabilityDelta: 0,
      reason: `Tide is actively ${tide.trend}, keeping water moving through the channel.`,
    });
  }

  // --- Current strength ------------------------------------------------
  if (tide.currentStrengthKts >= 1.5) {
    signals.push({
      label: 'Strong current',
      fishingDelta: 8,
      operabilityDelta: -3,
      reason: `Current strength of ${tide.currentStrengthKts.toFixed(1)} kts is strong enough to actively move bait.`,
    });
  } else if (tide.currentStrengthKts < 0.5) {
    signals.push({
      label: 'Weak current',
      fishingDelta: -6,
      operabilityDelta: 2,
      reason: `Current strength of ${tide.currentStrengthKts.toFixed(1)} kts is weak.`,
    });
  }

  // --- Wave / sea state --------------------------------------------------
  if (wave.heightM <= 1.25) {
    signals.push({
      label: `Sea state: ${seaState.state}`,
      fishingDelta: 10,
      operabilityDelta: 12,
      reason: `Sea state is ${seaState.state} (${wave.heightM.toFixed(1)} m) \u2014 comfortable for small craft to operate.`,
    });
  } else if (wave.heightM <= 2.5) {
    signals.push({
      label: `Sea state: ${seaState.state}`,
      fishingDelta: 0,
      operabilityDelta: -8,
      reason: `Sea state is ${seaState.state} (${wave.heightM.toFixed(1)} m) \u2014 moderate; some small craft may stay closer to shore.`,
    });
  } else {
    signals.push({
      label: `Sea state: ${seaState.state}`,
      fishingDelta: -22,
      operabilityDelta: -35,
      reason: `Sea state is ${seaState.state} (${wave.heightM.toFixed(1)} m) \u2014 likely to keep smaller boats in port.`,
    });
  }

  // --- Wind / Beaufort force -----------------------------------------
  if (beaufort.force <= 3) {
    signals.push({
      label: `Wind: Force ${beaufort.force} (${beaufort.label})`,
      fishingDelta: 8,
      operabilityDelta: 10,
      reason: `Wind is Beaufort Force ${beaufort.force} (${beaufort.label}) \u2014 favourable for small-craft operation.`,
    });
  } else if (beaufort.force <= 5) {
    signals.push({
      label: `Wind: Force ${beaufort.force} (${beaufort.label})`,
      fishingDelta: 0,
      operabilityDelta: -5,
      reason: `Wind is Beaufort Force ${beaufort.force} (${beaufort.label}) \u2014 manageable but worth monitoring.`,
    });
  } else {
    signals.push({
      label: `Wind: Force ${beaufort.force} (${beaufort.label})`,
      fishingDelta: -18,
      operabilityDelta: -28,
      reason: `Wind is Beaufort Force ${beaufort.force} (${beaufort.label}) \u2014 likely to suppress small-craft activity.`,
    });
  }

  // --- Rain probability -------------------------------------------------
  if (weather.rainProbabilityPct >= 60) {
    signals.push({
      label: 'High rain probability',
      fishingDelta: -8,
      operabilityDelta: -8,
      reason: `High rain probability (${weather.rainProbabilityPct}%) may cut trips short and reduce time on the water.`,
    });
  } else if (weather.rainProbabilityPct < 20) {
    signals.push({
      label: 'Low rain probability',
      fishingDelta: 3,
      operabilityDelta: 3,
      reason: `Low rain probability (${weather.rainProbabilityPct}%) keeps conditions predictable.`,
    });
  }

  // --- Visibility ---------------------------------------------------------
  if (weather.visibilityKm < 4) {
    signals.push({
      label: 'Reduced visibility',
      fishingDelta: -4,
      operabilityDelta: -12,
      reason: `Reduced visibility (${weather.visibilityKm.toFixed(1)} km) limits both fishing range and patrol sighting distance.`,
    });
  } else if (weather.visibilityKm >= 8) {
    signals.push({
      label: 'Clear visibility',
      fishingDelta: 2,
      operabilityDelta: 5,
      reason: `Clear visibility (${weather.visibilityKm.toFixed(1)} km) is favourable for extended trips and surveillance range.`,
    });
  }

  // --- Moon illumination (night-fishing window) ---------------------
  if (moon.illumination >= 0.7) {
    signals.push({
      label: `${moon.phase.name} \u2014 bright night window`,
      fishingDelta: 6,
      operabilityDelta: 0,
      reason: `High moon illumination (${Math.round(moon.illumination * 100)}%) extends the practical night-fishing window.`,
    });
  } else if (moon.illumination <= 0.15) {
    signals.push({
      label: `${moon.phase.name} \u2014 dark night window`,
      fishingDelta: -3,
      operabilityDelta: 0,
      reason: `Low moon illumination (${Math.round(moon.illumination * 100)}%) limits night-fishing visibility.`,
    });
  }

  return signals;
}

/** Fishing Activity Score: 0-100, band, and the reasons behind it. */
export function computeFishingActivity(signals) {
  const total = signals.reduce((sum, s) => sum + s.fishingDelta, 0);
  const score = Math.round(clamp(FISHING_BASELINE + total, 0, 100));
  const reasoning = signals
    .filter((s) => s.fishingDelta !== 0)
    .sort((a, b) => Math.abs(b.fishingDelta) - Math.abs(a.fishingDelta))
    .map((s) => s.reason);

  return {
    score,
    band: scoreToBand(score),
    reasoning: reasoning.length ? reasoning : ['Conditions are unremarkable across all monitored factors.'],
  };
}

/** Marine Intelligence Score: blends fishing suitability with general operability. */
export function computeMarineIntelligence(signals, fishingActivity) {
  const operabilityTotal = signals.reduce((sum, s) => sum + s.operabilityDelta, 0);
  const operabilityScore = clamp(OPERABILITY_BASELINE + operabilityTotal, 0, 100);
  const score = Math.round(clamp(
    MARINE_SCORE_WEIGHTS.fishing * fishingActivity.score + MARINE_SCORE_WEIGHTS.operability * operabilityScore,
    0,
    100,
  ));
  const band = scoreToBand(score);

  const ranked = [...signals].sort((a, b) => {
    const bTotal = Math.abs(b.fishingDelta) + Math.abs(b.operabilityDelta);
    const aTotal = Math.abs(a.fishingDelta) + Math.abs(a.operabilityDelta);
    return bTotal - aTotal;
  });

  const factors = ranked.slice(0, 4).map((s) => {
    const net = s.fishingDelta + s.operabilityDelta;
    return { label: s.label, weight: net > 0 ? 'positive' : net < 0 ? 'negative' : 'neutral' };
  });

  return {
    score, band, summary: buildSummary(band, ranked), factors,
  };
}

function buildSummary(band, rankedSignals) {
  const byNet = [...rankedSignals].sort(
    (a, b) => (b.fishingDelta + b.operabilityDelta) - (a.fishingDelta + a.operabilityDelta),
  );
  const top = byNet[0];
  const bottom = byNet[byNet.length - 1];
  const topNet = top ? top.fishingDelta + top.operabilityDelta : 0;
  const bottomNet = bottom ? bottom.fishingDelta + bottom.operabilityDelta : 0;

  if (band === 'very-high' || band === 'high') {
    const caveat = bottom && bottomNet < 0 ? ` despite ${bottom.label.toLowerCase()}` : '';
    return `Elevated marine suitability driven by ${top.label.toLowerCase()}${caveat}.`;
  }
  if (band === 'very-low' || band === 'low') {
    return `Reduced marine activity expected, primarily due to ${bottom.label.toLowerCase()}.`;
  }
  return `Mixed conditions this period \u2014 ${top.label.toLowerCase()} offset by ${bottom.label.toLowerCase()}.`;
}

/** Patrol Recommendation: level + message + reasons, derived from the two scores plus hazard checks. */
export function computePatrolRecommendation({ fishingActivity, wind, wave, weather }) {
  const beaufort = classifyBeaufort(wind.speedKts);
  const seaState = classifySeaState(wave.heightM);
  const hazardous = beaufort.force >= 7 || wave.heightM >= 4 || weather.visibilityKm < 2;

  if (hazardous) {
    return {
      level: 'calm',
      title: 'Sea conditions unsuitable for most craft',
      message: `${seaState.state} seas and Beaufort Force ${beaufort.force} winds are likely to keep both fishing and small-craft traffic close to shore. Routine coverage only.`,
      reasons: [
        `Wave height ${wave.heightM.toFixed(1)} m (${seaState.state})`,
        `Wind Beaufort Force ${beaufort.force} (${beaufort.label})`,
        weather.visibilityKm < 2 ? `Visibility reduced to ${weather.visibilityKm.toFixed(1)} km` : null,
      ].filter(Boolean),
    };
  }

  if (fishingActivity.score >= 70) {
    return {
      level: 'priority',
      title: 'Good day for offshore patrol',
      message: `High fishing-suitability score (${fishingActivity.score}/100, ${bandLabel(fishingActivity.band)}) with workable sea conditions makes today a strong candidate for an offshore patrol pass.`,
      reasons: [`Fishing Activity Score ${fishingActivity.score}/100 (${bandLabel(fishingActivity.band)})`, ...fishingActivity.reasoning.slice(0, 2)],
    };
  }

  if (fishingActivity.score >= 55) {
    return {
      level: 'monitor',
      title: 'Suitable for boundary monitoring',
      message: `Moderate-to-high fishing suitability (${fishingActivity.score}/100) favours a scheduled boundary pass rather than a reactive response.`,
      reasons: [`Fishing Activity Score ${fishingActivity.score}/100`, ...fishingActivity.reasoning.slice(0, 2)],
    };
  }

  if (fishingActivity.score >= 40) {
    return {
      level: 'monitor',
      title: 'Small boats likely active near the boundary',
      message: `Conditions are workable but only moderately favourable (${fishingActivity.score}/100) \u2014 expect scattered small-craft activity rather than a concentrated window.`,
      reasons: [`Fishing Activity Score ${fishingActivity.score}/100`, ...fishingActivity.reasoning.slice(0, 2)],
    };
  }

  return {
    level: 'calm',
    title: 'Routine coverage recommended',
    message: `Low fishing-suitability score (${fishingActivity.score}/100) suggests limited activity today \u2014 standard rotation is sufficient.`,
    reasons: [`Fishing Activity Score ${fishingActivity.score}/100`, ...fishingActivity.reasoning.slice(0, 2)],
  };
}

/**
 * Convenience entry point: run the whole engine in one call.
 * @param {object} inputs  { moon, tide, weather, wind, wave } — the resolved
 *                         snapshots from moonMath.getMoonSnapshot() and the
 *                         tide/weather/wind/wave services.
 */
export function runIntelligenceEngine(inputs) {
  const signals = buildSignals(inputs);
  const fishingActivity = computeFishingActivity(signals);
  const marineIntelligence = computeMarineIntelligence(signals, fishingActivity);
  const patrolRecommendation = computePatrolRecommendation({
    fishingActivity, wind: inputs.wind, wave: inputs.wave, weather: inputs.weather,
  });
  return { marineIntelligence, fishingActivity, patrolRecommendation };
}
