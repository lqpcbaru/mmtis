/**
 * moduleContent.js
 * Reference content shared by the Tide, Wind and Wave module pages.
 * Tide content follows the spec's "What happens / Fishing impact /
 * Enforcement impact" pattern; wind and wave content classify the live
 * reading against standard meteorological/oceanographic scales so the
 * numbers on screen come with plain-language operational context.
 * All notes describe general, well-established patterns — never a claim
 * about any specific vessel or an assertion of unlawful activity.
 */

export const TIDE_REGIME_CONTENT = {
  spring: {
    label: 'Spring Tide',
    whatHappens: 'The Sun, Earth and Moon are roughly aligned (around new and full moon), so their gravitational pull combines. High tides are higher, low tides are lower, and the tidal currents that flow to fill and drain that extra volume are noticeably stronger.',
    fishingImpact: 'Stronger currents move bait and nutrients through channels and over reef edges more vigorously, which often concentrates feeding activity into predictable windows around the flood and ebb.',
    enforcementImpact: 'The wider swing between high and low water changes what is navigable: sandbars and mudflats that are impassable at high tide can be exposed at low water, and channels that are shallow at neap tides may open up at high water.',
  },
  neap: {
    label: 'Neap Tide',
    whatHappens: 'The Sun and Moon are pulling at roughly right angles to each other (around the first and last quarter), so their effects partly cancel out. The tidal range is at its smallest for the month, and currents are correspondingly weaker.',
    fishingImpact: 'Weaker currents generally mean less concentrated feeding activity; activity tends to be more dispersed across the day rather than clustered around specific tide windows.',
    enforcementImpact: 'The smaller, calmer tidal swing makes water depth and vessel handling more predictable, which is favourable for operations that need stable conditions, such as close-quarters inspections.',
  },
};

/**
 * Standard Beaufort wind scale, 0–12, with a short patrol-relevant note per
 * force. `minKts` is the lower bound of each force band.
 */
export const BEAUFORT_SCALE = [
  { force: 0, minKts: 0, label: 'Calm', note: 'Sea like a mirror. No operational constraint.' },
  { force: 1, minKts: 1, label: 'Light Air', note: 'Ripples only. No operational constraint.' },
  { force: 2, minKts: 4, label: 'Light Breeze', note: 'Small wavelets. Comfortable for all vessel sizes.' },
  { force: 3, minKts: 7, label: 'Gentle Breeze', note: 'Large wavelets, scattered whitecaps. Comfortable for all vessel sizes.' },
  { force: 4, minKts: 11, label: 'Moderate Breeze', note: 'Small waves, frequent whitecaps. Small craft should monitor conditions.' },
  { force: 5, minKts: 17, label: 'Fresh Breeze', note: 'Moderate waves, many whitecaps. Small open boats become uncomfortable.' },
  { force: 6, minKts: 22, label: 'Strong Breeze', note: 'Large waves, spray likely. Small-craft advisory territory.' },
  { force: 7, minKts: 28, label: 'Near Gale', note: 'Sea heaps up, foam streaks. Small craft should return to shelter.' },
  { force: 8, minKts: 34, label: 'Gale', note: 'Moderately high waves, dense foam streaks. Small-craft operations should stand down.' },
  { force: 9, minKts: 41, label: 'Strong Gale', note: 'High waves, visibility reduced by spray. Only larger patrol vessels should operate.' },
  { force: 10, minKts: 48, label: 'Storm', note: 'Very high waves, surface largely white. Stand down all but essential operations.' },
  { force: 11, minKts: 56, label: 'Violent Storm', note: 'Exceptionally high waves. Stand down.' },
  { force: 12, minKts: 64, label: 'Hurricane', note: 'Air filled with foam and spray. Stand down.' },
];

export function classifyBeaufort(speedKts) {
  let match = BEAUFORT_SCALE[0];
  for (const band of BEAUFORT_SCALE) {
    if (speedKts >= band.minKts) match = band;
  }
  return match;
}

/**
 * Douglas sea-state scale, correlated to significant wave height. Provides
 * a plain-language sea condition and a short operational note for the wave
 * module.
 */
export const SEA_STATE_SCALE = [
  { state: 'Calm (glassy)', maxM: 0, note: 'Ideal conditions for any vessel size.' },
  { state: 'Calm (rippled)', maxM: 0.1, note: 'Ideal conditions for any vessel size.' },
  { state: 'Smooth', maxM: 0.5, note: 'Comfortable for small and medium craft.' },
  { state: 'Slight', maxM: 1.25, note: 'Generally comfortable; small open boats may feel some motion.' },
  { state: 'Moderate', maxM: 2.5, note: 'Small craft should exercise caution; larger patrol vessels unaffected.' },
  { state: 'Rough', maxM: 4, note: 'Small-craft advisory conditions; boarding operations become difficult.' },
  { state: 'Very Rough', maxM: 6, note: 'Small craft should not be operating; patrol vessels should reduce speed.' },
  { state: 'High', maxM: 9, note: 'Hazardous for most vessels; stand down non-essential operations.' },
  { state: 'Very High', maxM: 14, note: 'Hazardous for all but the largest vessels.' },
  { state: 'Phenomenal', maxM: Infinity, note: 'Extreme danger to all vessels.' },
];

export function classifySeaState(heightM) {
  return SEA_STATE_SCALE.find((band) => heightM <= band.maxM) || SEA_STATE_SCALE[SEA_STATE_SCALE.length - 1];
}
