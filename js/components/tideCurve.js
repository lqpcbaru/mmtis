import { el } from '../utils/dom.js';

/**
 * tideCurve.js
 * A lightweight, dependency-free SVG tide curve for the Tide module. This is
 * illustrative — it reconstructs a standard semi-diurnal sinusoid anchored
 * to the reported high/low tide times and heights, it is not a precise
 * tide-table plot. (Chart.js-backed trend charts are Phase 5 scope, for
 * Moon Cycle / Fishing Activity / Marine Score / Weather Trend — this
 * single-purpose tide curve is intentionally separate and simpler.)
 */

const SEMI_DIURNAL_PERIOD_HOURS = 12.42; // average lunar semi-diurnal tidal period
const VIEW_W = 640;
const VIEW_H = 220;
const PAD = 28;

function timeToHours(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h + m / 60;
}

function buildSeries(tide) {
  const amplitude = tide.tidalRangeM / 2;
  const midline = (tide.highTide.heightM + tide.lowTide.heightM) / 2;
  const highHour = timeToHours(tide.highTide.time);
  const points = [];
  for (let h = 0; h <= 24; h += 0.25) {
    const height = midline + amplitude * Math.cos((2 * Math.PI * (h - highHour)) / SEMI_DIURNAL_PERIOD_HOURS);
    points.push({ h, height });
  }
  return { points, amplitude, midline };
}

/** @param {object} tide  the resolved tideService payload */
export function createTideCurve(tide) {
  const { points, amplitude, midline } = buildSeries(tide);
  const minH = midline - amplitude - 0.15;
  const maxH = midline + amplitude + 0.15;

  const xFor = (h) => PAD + (h / 24) * (VIEW_W - PAD * 2);
  const yFor = (height) => VIEW_H - PAD - ((height - minH) / (maxH - minH)) * (VIEW_H - PAD * 2);

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(p.h).toFixed(1)} ${yFor(p.height).toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${xFor(24).toFixed(1)} ${VIEW_H - PAD} L ${xFor(0).toFixed(1)} ${VIEW_H - PAD} Z`;

  const nowHour = new Date().getHours() + new Date().getMinutes() / 60;
  const nowX = xFor(nowHour);
  const nowY = yFor(tide.currentHeightM);

  const highX = xFor(timeToHours(tide.highTide.time));
  const highY = yFor(tide.highTide.heightM);
  const lowX = xFor(timeToHours(tide.lowTide.time));
  const lowY = yFor(tide.lowTide.heightM);

  const hourTicks = [0, 6, 12, 18, 24]
    .map((h) => `<text x="${xFor(h).toFixed(1)}" y="${VIEW_H - 8}" class="tide-curve__tick">${String(h).padStart(2, '0')}:00</text>`)
    .join('');

  const wrapper = el('div', { class: 'tide-curve' });
  wrapper.innerHTML = `
    <svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img" aria-label="Illustrative 24 hour tide curve">
      <defs>
        <linearGradient id="tideFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--c-tide-blue)" stop-opacity="0.35" />
          <stop offset="100%" stop-color="var(--c-tide-blue)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#tideFill)" stroke="none"></path>
      <path d="${pathD}" fill="none" stroke="var(--c-tide-blue)" stroke-width="2.5" stroke-linecap="round"></path>

      <circle cx="${highX.toFixed(1)}" cy="${highY.toFixed(1)}" r="4" class="tide-curve__point tide-curve__point--high"></circle>
      <text x="${highX.toFixed(1)}" y="${(highY - 12).toFixed(1)}" class="tide-curve__label">High \u00b7 ${tide.highTide.time}</text>

      <circle cx="${lowX.toFixed(1)}" cy="${lowY.toFixed(1)}" r="4" class="tide-curve__point tide-curve__point--low"></circle>
      <text x="${lowX.toFixed(1)}" y="${(lowY + 20).toFixed(1)}" class="tide-curve__label">Low \u00b7 ${tide.lowTide.time}</text>

      <line x1="${nowX.toFixed(1)}" y1="${PAD}" x2="${nowX.toFixed(1)}" y2="${VIEW_H - PAD}" class="tide-curve__now-line"></line>
      <circle cx="${nowX.toFixed(1)}" cy="${nowY.toFixed(1)}" r="5" class="tide-curve__point tide-curve__point--now"></circle>

      ${hourTicks}
    </svg>
    <span class="tide-curve__caption">Illustrative 24h curve reconstructed from reported high/low \u2014 not a precise tide-table plot.</span>
  `;
  return wrapper;
}
