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
    name: 'Pertemuan Muara Sungai',
    lat: 3.0180,
    lon: 101.3720,
    modifier: 8,
    note: 'Aliran keluar kaya nutrien biasanya menumpukan umpan dan aktiviti memberi makan.',
  },
  {
    key: 'reef-edge',
    name: 'Selat Pinggir Terumbu',
    lat: 2.9850,
    lon: 101.4050,
    modifier: 5,
    note: 'Struktur terumbu menarik aktiviti memberi makan, terutamanya semasa air pasang surut bergerak.',
  },
  {
    key: 'station',
    name: 'Titik Rujukan Stesen',
    lat: 3.0000,
    lon: 101.3900,
    modifier: 0,
    note: 'Bacaan stesen langsung itu sendiri \u2014 asas, tiada pengubah dikenakan.',
  },
  {
    key: 'outer-boundary',
    name: 'Garis Sempadan Luar',
    lat: 3.0350,
    lon: 101.4300,
    modifier: -6,
    note: 'Air terbuka yang lebih dalam berhampiran sempadan; secara umum aktiviti lebih berselerak.',
  },
];
