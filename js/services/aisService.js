/**
 * aisService.js
 * Live AIS (Automatic Identification System) vessel-position feed for the
 * Phase 5 marine map.
 *
 * PROVIDER DECISION (researched July 2026 — see README "AIS provider"
 * section for the full comparison):
 *   Primary  : aisstream.io — free, real-time WebSocket AIS stream,
 *              terrestrial-receiver network, bounding-box + MMSI filtering,
 *              no credit card required for a free API key.
 *   Fallback : AISHub — free, but requires running/sharing a receiving
 *              station for full access; keep as a documented alternative
 *              only, do not depend on it as the primary source.
 *   Do NOT use scraped/unofficial endpoints from consumer tracking sites —
 *   both of the above are the providers' own official, ToS-compliant APIs.
 *
 * This file is a connection *contract*, not a live integration: Phase 1–4
 * ship without a network call here. Phase 5 fills in a real API key (via
 * an environment-injected value — NEVER hard-code a key in this file) and
 * wires `onPosition` into the Leaflet vessel layer.
 *
 * Coverage note: aisstream.io is terrestrial-receiver based, so vessels far
 * offshore or outside receiver range may not appear. For open-ocean /
 * satellite-AIS coverage, a paid provider (e.g. Datalastic, Spire Maritime)
 * would need to be added alongside this one — noted here so Phase 5 doesn't
 * have to re-research it.
 */

const AIS_STREAM_URL = 'wss://stream.aisstream.io/v0/stream';

/**
 * Open a live AIS WebSocket subscription scoped to a bounding box.
 *
 * @param {object} opts
 * @param {string} opts.apiKey            aisstream.io API key (Phase 5: inject, never hard-code)
 * @param {[[number,number],[number,number]]} opts.boundingBox  [[latMin,lonMin],[latMax,lonMax]]
 * @param {string[]} [opts.mmsiFilter]    optional MMSI allow-list
 * @param {(position: object) => void} opts.onPosition  called for every PositionReport message
 * @param {(err: Event) => void} [opts.onError]
 * @returns {{ close: () => void }} handle to close the subscription
 *
 * TODO (Phase 5): call this from the Leaflet map module, translate each
 * position into a marker update, and throttle re-renders (AIS can send
 * several messages per second across a busy strait).
 */
export function subscribeToAISPositions({ apiKey, boundingBox, mmsiFilter = [], onPosition, onError }) {
  if (!apiKey) {
    // eslint-disable-next-line no-console
    console.warn('[aisService] No API key configured — AIS layer stays offline until Phase 5 wiring.');
    return { close() {} };
  }

  const socket = new WebSocket(AIS_STREAM_URL);

  socket.onopen = () => {
    socket.send(JSON.stringify({
      APIKey: apiKey,
      BoundingBoxes: [boundingBox],
      ...(mmsiFilter.length ? { FiltersShipMMSI: mmsiFilter } : {}),
      FilterMessageTypes: ['PositionReport'],
    }));
  };

  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      if (message?.MessageType === 'PositionReport') {
        onPosition(normalizePositionReport(message));
      }
    } catch (err) {
      onError?.(err);
    }
  };

  socket.onerror = (err) => onError?.(err);

  return { close: () => socket.close() };
}

/** Normalize a raw aisstream.io PositionReport into the shape the map layer expects. */
function normalizePositionReport(message) {
  const report = message.Message?.PositionReport ?? {};
  const meta = message.MetaData ?? {};
  return {
    mmsi: meta.MMSI ?? report.UserID,
    name: meta.ShipName?.trim() || 'Unknown Vessel',
    lat: meta.latitude ?? report.Latitude,
    lon: meta.longitude ?? report.Longitude,
    speedKts: report.Sog,
    courseDeg: report.Cog,
    headingDeg: report.TrueHeading,
    navStatus: report.NavigationalStatus,
    timestamp: meta.time_utc ?? new Date().toISOString(),
  };
}
