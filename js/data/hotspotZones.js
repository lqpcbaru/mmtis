/**
 * hotspotZones.js
 * Reference points near the station used by the map's "Fishing Suitability
 * Hotspots" layer. There is no per-zone live sensor feed (only one station
 * reading exists), so each zone's score is the CURRENT Fishing Activity
 * Score from the Marine Intelligence Engine plus a small, honestly-labelled
 * modifier based on general habitat characteristics (river mouths and reef
 * edges concentrate bait more than open channel water; the outer boundary
 * is more dispersed). This is clearly documented in the UI as a general
 * pattern, not zone-specific telemetry — avoids the trap of presenting
 * fabricated precision as if it were measured.
 */

export const HOTSPOT_ZONES = [
  {
    key: 'river-mouth',
    name: 'River Mouth Confluence',
    lat: 3.0180,
    lon: 101.3720,
    modifier: 8,
    note: 'Nutrient-rich outflow typically concentrates bait and feeding activity.',
  },
  {
    key: 'reef-edge',
    name: 'Reef Edge Channel',
    lat: 2.9850,
    lon: 101.4050,
    modifier: 5,
    note: 'Reef structure attracts feeding activity, especially on a moving tide.',
  },
  {
    key: 'station',
    name: 'Station Reference Point',
    lat: 3.0000,
    lon: 101.3900,
    modifier: 0,
    note: 'The live station reading itself \u2014 baseline, no modifier applied.',
  },
  {
    key: 'outer-boundary',
    name: 'Outer Boundary Line',
    lat: 3.0350,
    lon: 101.4300,
    modifier: -6,
    note: 'Deeper open water off the boundary; generally more dispersed activity.',
  },
];
