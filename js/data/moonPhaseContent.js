/**
 * moonPhaseContent.js
 * Fisheries-domain reference content for each of the 8 moon phases, shown in
 * the Moon Wheel detail panel. This is general tidal/fisheries knowledge —
 * how spring/neap cycles typically influence currents and activity — never
 * a claim about any specific vessel or an assertion that fishing observed
 * during a given phase is unlawful. Illumination and today's Hijri-day
 * mapping are computed live from moonMath.js / hijriService.js; only the
 * qualitative fields live here.
 */

export const MOON_PHASE_CONTENT = {
  new: {
    description: 'Sun, Earth and Moon are aligned, producing the month\u2019s largest tidal range.',
    hijriDayRange: '1 (start of month)',
    tideType: 'Spring',
    currentStrength: 'Strong',
    fishingNotes: 'Strong tidal currents move bait and nutrients through channels, often producing active feeding windows near river mouths and reef edges.',
    enforcementNotes: 'A wider tidal range exposes sandbars and mudflats at low water and deepens channels at high water, changing which routes small craft can use to cross a boundary.',
    patrolStrategy: 'Time passes around peak flood and ebb to cover the widest range of accessible channels; watch river-mouth choke points where traffic concentrates.',
  },
  'waxing-crescent': {
    description: 'A thin, growing sliver is lit, about a week after the new moon\u2019s spring tide.',
    hijriDayRange: '2\u20136',
    tideType: 'Transitional \u2014 easing toward Neap',
    currentStrength: 'Moderate, easing',
    fishingNotes: 'Currents are calming from the new-moon peak; activity tends to be steady rather than concentrated at specific hours.',
    enforcementNotes: 'Moderate, predictable currents make for straightforward vessel handling with no unusual channel exposure.',
    patrolStrategy: 'A good window for routine, evenly spaced coverage rather than tide-timed passes.',
  },
  'first-quarter': {
    description: 'The Moon shows a half-disc; Sun and Moon pull at right angles, producing the month\u2019s smallest tidal range.',
    hijriDayRange: '7\u20138',
    tideType: 'Neap',
    currentStrength: 'Weak',
    fishingNotes: 'Weaker currents generally mean less concentrated feeding activity; smaller craft may range further to find productive water.',
    enforcementNotes: 'Calmer water and a modest tidal range make close-quarters inspection and boarding operations safer and easier.',
    patrolStrategy: 'Favourable window for scheduled vessel inspections and boundary-line checks that benefit from calm conditions.',
  },
  'waxing-gibbous': {
    description: 'More than half lit and growing, with tides building back up toward the full-moon spring.',
    hijriDayRange: '9\u201313',
    tideType: 'Transitional \u2014 building toward Spring',
    currentStrength: 'Moderate, strengthening',
    fishingNotes: 'Currents are picking up again; activity often increases in the days leading into the full moon.',
    enforcementNotes: 'Watch for early signs of the tidal range widening, especially around exposed sandbanks.',
    patrolStrategy: 'Use this window to pre-position assets ahead of the stronger full-moon spring-tide patrol period.',
  },
  full: {
    description: 'The Moon\u2019s disc is fully lit; together with the new moon this produces the month\u2019s other spring-tide peak.',
    hijriDayRange: '14\u201315',
    tideType: 'Spring',
    currentStrength: 'Strong',
    fishingNotes: 'Bright moonlight extends the practical night-fishing window; combined with strong currents this is often the month\u2019s most active period.',
    enforcementNotes: 'Night visibility is unusually good, but the same strong currents and wide tidal range apply as at the new moon.',
    patrolStrategy: 'Night patrols benefit from natural illumination; maintain the same channel and river-mouth coverage used for the new-moon spring tide.',
  },
  'waning-gibbous': {
    description: 'Illumination is shrinking back from full; tides are easing from the second spring peak.',
    hijriDayRange: '16\u201320',
    tideType: 'Transitional \u2014 easing toward Neap',
    currentStrength: 'Moderate, easing',
    fishingNotes: 'Activity typically tapers gradually rather than dropping sharply.',
    enforcementNotes: 'Conditions become progressively calmer and more predictable.',
    patrolStrategy: 'Shift from tide-timed passes back toward routine, evenly spaced coverage.',
  },
  'last-quarter': {
    description: 'A half-disc again, mirroring the first quarter \u2014 the month\u2019s second neap tide.',
    hijriDayRange: '21\u201322',
    tideType: 'Neap',
    currentStrength: 'Weak',
    fishingNotes: 'Similar to the first quarter: currents are weak and activity is generally dispersed.',
    enforcementNotes: 'Calm water again favours close-quarters work.',
    patrolStrategy: 'Second good window in the month for scheduled inspections and methodical boundary checks.',
  },
  'waning-crescent': {
    description: 'A thin sliver remains before the cycle returns to new moon and the next spring tide.',
    hijriDayRange: '23\u201329',
    tideType: 'Transitional \u2014 building toward Spring',
    currentStrength: 'Moderate, strengthening',
    fishingNotes: 'Currents are building again ahead of the new moon; treat this as an early-warning period.',
    enforcementNotes: 'Watch for the tidal range beginning to widen again.',
    patrolStrategy: 'Use this run-up period to plan and stage resources for the next spring-tide patrol cycle.',
  },
};
