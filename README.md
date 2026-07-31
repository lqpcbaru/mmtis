# MMTIS — Marine Moon & Tide Intelligence System

A marine intelligence dashboard for fisheries officers, built as a
government-grade decision-support tool — **not** a weather app, **not** an
astronomy app. It fuses moon phase, tide, wind, wave and weather data into a
single environmental picture: a Fishing Activity Score, a Marine
Intelligence Score, and a Patrol Recommendation.

**All five phases are complete: UI & Dashboard, Moon & Hijri modules, Tide/
Weather/Wind/Wave modules, the Marine Intelligence Engine, and Maps/Charts/
API integration.** See *What each phase includes* below for details, and
*Roadmap* for what a real deployment would still need to add (API keys,
government data feeds, hosting).

---

## Running it

ES modules are loaded with `<script type="module">`, which browsers block
from `file://` for security reasons. Serve the folder over HTTP:

```bash
# Python
python3 -m http.server 8080

# Node
npx serve .
```

Then open `http://localhost:8080`.

---

## Folder structure

```
mmtis/
├── index.html                 Dashboard shell (skeleton markup + mount points)
├── README.md
├── assets/
│   └── icons/
│       └── favicon.svg
├── pages/
│   ├── moon.html               Interactive Moon Wheel module
│   ├── hijri.html               Interactive Hijri Timeline module
│   ├── tide.html                 Tide module — curve + impact notes
│   ├── weather.html               Weather module
│   ├── wind.html                   Wind module
│   ├── wave.html                    Wave module
│   ├── map.html                      Marine map (Leaflet)
│   └── trends.html                    Trend charts (Chart.js)
├── styles/
│   ├── variables.css           Design tokens (color, type, spacing, motion)
│   ├── base.css                 Reset, fonts, accessibility baseline
│   ├── layout.css                Bridge-console grid, module-page-grid, breakpoints
│   ├── components.css            Cards, dial, compass, moon badge, banner, nav, module-detail
│   ├── animations.css            Keyframes, ambient motion, reduced-motion
│   ├── moon.css                  Moon Wheel–specific styling
│   ├── hijri.css                 Hijri Timeline calendar styling
│   ├── modules.css               Tide curve, large compass, module hero, chart cards
│   └── map.css                   Leaflet container, dark-themed popups/controls, markers
└── js/
    ├── app.js                   Dashboard entry point — wires data → components
    ├── pages/                    Per-page controllers
    │   ├── moonPage.js            Wires the wheel + detail panel together
    │   ├── hijriPage.js           Owns calendar month state, wires navigation
    │   ├── tidePage.js             Tide curve + detail + impact notes
    │   ├── weatherPage.js          Weather hero + detail + patrol note
    │   ├── windPage.js             Wind hero (large compass) + Beaufort detail
    │   ├── wavePage.js             Wave hero + Douglas sea-state detail
    │   ├── mapPage.js               Leaflet map: base + nautical + hotspots + AIS
    │   └── trendsPage.js            Builds the 29-day series, renders 4 charts
    ├── components/               Reusable, framework-free UI primitives
    │   ├── bridgeStrip.js         Top bar: date / Hijri date / moon snapshot
    │   ├── navBar.js               Shared module tab bar (9 destinations)
    │   ├── dial.js                 Signature radial gauge (Marine Score)
    │   ├── instrumentCard.js       Generic data-card factory
    │   ├── compass.js              Wind-direction SVG compass
    │   ├── moonBadge.js            Illumination-accurate moon disc icon
    │   ├── moonWheel.js            Interactive 8-phase circular wheel
    │   ├── moonDetailPanel.js      Moon phase detail card
    │   ├── moduleDetail.js         Shared detail-panel builders (all modules)
    │   ├── tideCurve.js            Illustrative 24h SVG tide curve
    │   ├── hijriCalendar.js        Interactive month grid + day detail strip
    │   └── patrolBanner.js         Patrol recommendation ticker
    ├── data/
    │   ├── mockData.js            Station location only (score mocks removed in Phase 4)
    │   ├── moonPhaseContent.js    Fisheries-domain content per moon phase
    │   ├── moduleContent.js       Tide regime / Beaufort / sea-state reference content
    │   └── hotspotZones.js        Named zones for the map's hotspot layer
    ├── services/                  One file per external data domain.
    │   ├── hijriService.js         LIVE — Aladhan API, local-approx fallback
    │   ├── weatherService.js       LIVE — Open-Meteo Forecast API, offline fallback
    │   ├── windService.js          LIVE — Open-Meteo Forecast API, offline fallback
    │   ├── waveService.js          LIVE — Open-Meteo Marine API, offline fallback
    │   ├── tideService.js          LIVE (approx) — Open-Meteo Marine, or WorldTides if keyed
    │   ├── aisService.js           Real aisstream.io WebSocket contract (needs a key)
    │   ├── intelligenceEngine.js   Marine Intelligence Engine (Phase 4)
    │   └── trendService.js         Builds the Trends page's 29-day series (Phase 5)
    └── utils/
        ├── dom.js                  el(), qs(), icon(), skeleton helpers
        ├── dateUtils.js             Gregorian date formatting
        ├── moonMath.js              Real synodic-month moon phase math
        ├── scoring.js                clamp() / scoreToBand() / bandLabel() / bandHexColor()
        ├── geo.js                    degreesToCompassLabel()
        ├── http.js                   fetchJSON() with timeout, used by every live service
        └── chartTheme.js             Chart.js color/options shared by the Trends page
```

## Design system

**Concept — "Bridge Console":** a fisheries patrol vessel's night bridge.
Deep abyssal navy hull (`--c-abyss-950`), bioluminescent teal
instrumentation (`--c-current-teal`), a brass-glow signature dial for the
Marine Intelligence Score, and coral navigation-light accents
(`--c-patrol-coral`) reserved for patrol alerts. Glassmorphism panels
(`--c-glass-fill` / `--c-glass-border`) sit over an ambient, slowly drifting
caustic-light background. Type pairs a geometric display face (Space
Grotesk) for headers and the dial numeral, a body face (Inter) for copy,
and a monospace instrument face (IBM Plex Mono) for every data readout —
tide heights, coordinates, timestamps — the same way an analog instrument
panel differentiates labels from digits.

All tokens live in `styles/variables.css`; no component stylesheet
hard-codes a color, radius or spacing value.

## What Phase 1 includes

- Full responsive dashboard shell: bridge strip, hero dial, instrument
  grid, patrol banner, bottom row — desktop → tablet → mobile.
- Real moon-phase mathematics (synodic month calculation), not mocked.
- Service-layer contracts for Hijri, Weather, Wind, Wave and Tide data,
  already shaped for their real Phase 5 implementations.
- Mocked Marine Intelligence Score / Fishing Activity Score / Patrol
  Recommendation — real fusion logic arrives in Phase 4.
- Loading skeletons, staggered entrance animation, hover states, glass
  panel styling, accessible focus states, `prefers-reduced-motion` support.

## What Phase 2 includes

- **Interactive Moon Wheel** (`pages/moon.html`) — all 8 phases arranged
  around a circle, centered on today's live phase. Clicking a phase shows
  Description, Hijri Day range, Moon Illumination, Tide Type, Current
  Strength, Fishing Notes, Enforcement Notes and Recommended Patrol
  Strategy. Illumination is computed live from the same synodic-month math
  as the dashboard, not hard-coded.
- **Interactive Hijri Timeline** (`pages/hijri.html`) — a navigable month
  calendar overlaying a Hijri date on every Gregorian day, colour-coded by
  the tide regime it normally produces (spring/neap), with the four
  principal phase days (New / First Quarter / Full / Last Quarter) marked
  with a moon-icon badge. Click any day for a detail strip.
- A shared nav bar ties the Dashboard, Moon Wheel and Hijri Timeline
  together as one console.
- Domain content (`js/data/moonPhaseContent.js`) stays at the level of
  general tidal/fisheries patterns — it never claims that fishing observed
  during a given phase is unlawful, consistent with the project's
  environmental-suitability-only framing.

## What Phase 3 includes

- **Tide module** (`pages/tide.html`) — Current/High/Low/Next tide, tidal
  range and regime, plus an illustrative 24-hour SVG tide curve
  (dependency-free, reconstructed from the reported high/low — not a
  precise tide-table plot). Below it, the spec's required
  What Happens / Fishing Impact / Enforcement Impact triplet, driven by
  whichever regime (spring or neap) is currently in effect.
- **Weather module** (`pages/weather.html`) — condition, temperature,
  feels-like, humidity, pressure, visibility, rain probability, and a
  short patrol note keyed off visibility/rain thresholds.
- **Wind module** (`pages/wind.html`) — speed, direction, gust, a
  large interactive compass, and the reading's exact position on the
  standard 0–12 Beaufort scale with a matching operational note.
- **Wave module** (`pages/wave.html`) — height, period, direction, and
  sea condition classified against the standard Douglas sea-state scale
  with a matching operational note.
- Dashboard summary cards for Tide/Weather/Wind/Current now link straight
  through to their full module page.
- Refactored the detail-panel and two-column grid markup used by every
  module (Moon included) into shared builders
  (`js/components/moduleDetail.js`, `.module-page-grid`, `.module-detail`)
  so no module re-implements the same card shape — keeping to the brief's
  "never duplicate code" rule as the app has grown.

## What Phase 4 includes

`js/services/intelligenceEngine.js` replaces the hard-coded `mockData.js`
scores with a real, rule-based fusion engine — deliberately rule-based
rather than a black box, because a government dashboard needs to
**always explain WHY** (the spec's own words).

**How it works:** every reading (tide regime/trend/current, wave height,
wind Beaufort force, rain probability, visibility, moon illumination) is
turned into a labelled **signal** carrying a plain-language reason and two
point deltas — one toward the Fishing Activity Score, one toward a general
Operability Score. The two scores are then just weighted sums of whichever
signals fired:

- **Fishing Activity Score** = `50 + Σ fishingDelta`, clamped to 0–100.
- **Marine Intelligence Score** = `45% × Fishing Activity Score + 55% ×
  Operability Score` (`Operability = 70 + Σ operabilityDelta`), clamped to
  0–100 — a broader "how favourable/notable are conditions right now"
  reading that also weighs safety/navigability, not just fishing
  suitability.
- **Reasoning / factors lists** are just the fired signals, sorted by how
  much they moved the score — nothing is written after the fact to
  justify a number; the number *is* the sum of the reasons.
- **Patrol Recommendation** layers explicit hazard checks (wave ≥ 4 m,
  Beaufort ≥ 7, visibility < 2 km → stand down regardless of score) on top
  of the Fishing Activity Score to pick a level (`calm` / `monitor` /
  `priority`) and one of the spec's example messages ("Good day for
  offshore patrol", "Suitable for boundary monitoring", "Small boats
  likely active", "Sea conditions unsuitable").

Every function in the engine is pure — no fetching, no DOM — so it's easy
to unit test and safe to call from any page. Extending it later (e.g. an
AIS vessel-density signal in Phase 5) means adding one more entry to
`buildSignals()`; nothing else changes.

**A note on the current numbers:** this was written when Tide/Weather/Wind/
Wave were still static mocks, so the engine always produced the same high
score. Phase 5 (below) wires all four to live, free APIs, so scores now
move with real day-to-day conditions — this section is kept as a record of
how the engine works, not a claim about today's specific numbers.

## What Phase 5 includes

### Live API wiring — 4 of 5 domains work with zero configuration

| Service | Provider | Key required? | Fallback |
|---|---|---|---|
| **Hijri** | [Aladhan API](https://aladhan.com) | No | Local tabular approximation |
| **Weather** | [Open-Meteo Forecast API](https://open-meteo.com) | No | Static offline snapshot |
| **Wind** | Open-Meteo Forecast API | No | Static offline snapshot |
| **Wave** | Open-Meteo Marine API | No | Static offline snapshot |
| **Tide** | Open-Meteo Marine (`sea_level_height_msl`, approximate) | No | Static offline snapshot |
| **Tide (authoritative)** | [WorldTides API](https://www.worldtides.info) | Yes (100 free credits on signup) | Falls back to the Open-Meteo tier above |
| **AIS vessels** | [aisstream.io](https://aisstream.io) | Yes (free) | Demo markers on the map |

Every service was rewired against each provider's **current, verified**
documentation (fetched and checked before writing the integration, not
recalled from memory) rather than left as a stub — genuinely live data with
no signup required for weather, wind, wave, tide (approximate), and Hijri.
Each call has an 8-second timeout (`utils/http.js`) and a graceful
try/catch fallback, so a network hiccup degrades to the offline snapshot
instead of blanking the dashboard. All five function signatures are
unchanged from Phase 1, so nothing else in the app had to change to pick
up live data — that was the whole point of shaping the stubs like real
`fetch()` calls from day one.

**Tide gets special handling**: Open-Meteo's own docs caution that
`sea_level_height_msl` is referenced to global mean sea level, not a
harbour chart datum, and isn't suitable for coastal navigation — so that
tier is clearly labelled as an approximation. The spring/neap **regime**
itself is never approximated in any tier; it's computed from real moon-age
astronomy regardless of which tide provider is active. For operational
accuracy, configure `WORLD_TIDES_API_KEY` in `tideService.js`.

### Marine Map (`pages/map.html`)

Built on Leaflet (loaded from CDN, no build step):
- OpenStreetMap base tiles + an OpenSeaMap nautical seamark overlay
  (buoys, depth markers), toggleable via the layer control.
- **Fishing Suitability Hotspots** — real Fishing Activity Score from the
  Phase 4 engine, applied to a handful of named zones
  (`js/data/hotspotZones.js`) with an honestly-labelled general habitat
  modifier (river mouths and reef edges concentrate bait more than open
  channel water) — not fabricated per-zone sensor readings. Popups show
  the score, band and reasoning.
- **AIS Vessels** — wired to the real `aisService.js` WebSocket contract
  from Phase 2. Without a key it stays inert, so the map shows clearly
  labelled demo vessels instead of an empty layer; drop in an
  aisstream.io key and real traffic replaces them automatically.

### Trend Charts (`pages/trends.html`)

Chart.js (CDN), four charts over a 29-day window (14 days back → today →
14 days forward), matching the spec's required set: **Moon Cycle**,
**Fishing Activity**, **Marine Score**, **Weather Trend**.
`js/services/trendService.js` documents exactly what's real vs
illustrative in each: moon illumination and the spring/neap tidal-range
curve are real astronomy; Fishing Activity and Marine Score are computed
for real, per day, by the same engine used everywhere else; only the
day-to-day wind/wave/weather *inputs* feeding those days are a labelled
illustrative variation of today's live reading, since the underlying
services currently return a single "now" snapshot rather than a forecast
series (Open-Meteo supports up to 16 forecast days — trendService.js is
exactly where that upgrade would plug in).

## AIS provider research (done in Phase 2, wired in Phase 5)

| Provider | Type | Cost | Notes |
|---|---|---|---|
| **aisstream.io** (chosen) | Terrestrial AIS, WebSocket | Free, API key required | Real-time `PositionReport` stream, bounding-box + MMSI filtering. No credit card. Coverage limited to receiver range (coastal/strait waters, which matches this project's use case). |
| AISHub | Terrestrial AIS | Free | Requires operating/sharing a receiving station for full access — kept as a documented fallback only. |
| Datalastic / VesselFinder / MyShipTracking / Kpler (MarineTraffic, Spire) | Terrestrial + satellite AIS | Paid (from ~€99/mo) | Consider only if open-ocean (beyond coastal receiver range) coverage becomes a requirement. |

`js/services/aisService.js` implements the aisstream.io WebSocket contract
(`wss://stream.aisstream.io/v0/stream`, bounding-box subscription,
`PositionReport` normalization) behind a guard that no-ops until a real API
key is supplied. `pages/map.html` calls it for real — pass a key and the
demo vessel markers are replaced by live traffic with no other changes.

## Roadmap (all delivered)

| Phase | Scope |
|---|---|
| **1 — done** | UI & Dashboard shell |
| **2 — done** | Interactive Moon Wheel (8 phases, detail panel) + Hijri Timeline calendar |
| **3 — done** | Full Tide / Weather / Wind / Wave modules with explanatory fishing & enforcement impact copy |
| **4 — done** | Marine Intelligence Engine — real, explainable scoring logic replacing `mockData.js` |
| **5 — done** | Leaflet map (nautical overlay, live hotspots, AIS layer) + Chart.js trend charts + live API wiring for Hijri/Weather/Wind/Wave/Tide |

## What a real government deployment still needs

Everything above runs today with zero configuration. Before handing this
to an actual fisheries department, still needed:

- **A `WORLD_TIDES_API_KEY`** (or equivalent authoritative, chart-datum
  tide provider) in `tideService.js` — the free Open-Meteo tier is clearly
  labelled as an approximation and isn't suitable for coastal navigation.
- **An aisstream.io API key** in whatever calls `aisService.js` (currently
  `mapPage.js`) to replace the labelled demo vessels with real AIS traffic.
- **A multi-day forecast upgrade** to weather/wind/wave (Open-Meteo
  supports up to 16 days) so the Trends charts show a real forecast
  instead of the labelled illustrative variation — `trendService.js` is
  where that plugs in.
- **Hosting + HTTPS** — Leaflet/Chart.js CDN assets and every live API
  call require a real origin; this can't run from `file://`.
- **A real intelligence review** of the Marine Intelligence Engine's rule
  weights (`intelligenceEngine.js`) by domain experts before any
  operational use — the current weights are a reasonable, fully
  transparent starting model, not a validated one.

## A note on framing

The Fishing Activity Score and Patrol Recommendation estimate **environmental
suitability for fishing activity only**. They never assert that illegal
fishing is occurring — that judgement remains with the officer.
