/**
 * trendsPage.js
 * Controller for pages/trends.html (Phase 5 — Charts module).
 * Renders the spec's four required charts: Moon Cycle, Fishing Activity,
 * Marine Score, Weather Trend. Chart.js is loaded from a CDN script tag in
 * trends.html before this module runs.
 */

import { qs } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { fetchWeather } from '../services/weatherService.js';
import { fetchWind } from '../services/windService.js';
import { fetchWave } from '../services/waveService.js';
import { buildTrendSeries } from '../services/trendService.js';
import { CHART_COLORS, baseChartOptions } from '../utils/chartTheme.js';

const navRoot = qs('#nav-root');
navRoot.append(createNavBar({ active: 'trends', basePath: '../' }));

const STATION = { lat: 3.0, lon: 101.39 };

function formatLabel(date, offset) {
  if (offset === 0) return 'Today';
  const label = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  return label;
}

async function load() {
  const now = new Date();
  const [weatherBaseline, windBaseline, waveBaseline] = await Promise.all([
    fetchWeather(STATION.lat, STATION.lon, now),
    fetchWind(STATION.lat, STATION.lon, now),
    fetchWave(STATION.lat, STATION.lon, now),
  ]);

  const series = buildTrendSeries({
    weatherBaseline, windBaseline, waveBaseline, centerDate: now,
  });
  const labels = series.map((d) => formatLabel(d.date, d.offset));

  renderMoonChart(labels, series);
  renderFishingChart(labels, series);
  renderMarineChart(labels, series);
  renderWeatherChart(labels, series);
}

function renderMoonChart(labels, series) {
  const ctx = qs('#moon-cycle-chart');
  // eslint-disable-next-line no-new
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Moon Illumination (%)',
        data: series.map((d) => Math.round(d.moon.illumination * 100)),
        borderColor: CHART_COLORS.moonlight,
        backgroundColor: 'rgba(238,243,249,0.10)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        borderWidth: 2,
      }],
    },
    options: baseChartOptions({ yLabel: '% illuminated' }),
  });
}

function renderFishingChart(labels, series) {
  const ctx = qs('#fishing-activity-chart');
  // eslint-disable-next-line no-new
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Fishing Activity Score',
        data: series.map((d) => d.fishingActivity.score),
        borderColor: CHART_COLORS.patrolCoral,
        backgroundColor: 'rgba(255,122,89,0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        borderWidth: 2,
      }],
    },
    options: baseChartOptions({ yLabel: 'Score / 100' }),
  });
}

function renderMarineChart(labels, series) {
  const ctx = qs('#marine-score-chart');
  // eslint-disable-next-line no-new
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Marine Intelligence Score',
        data: series.map((d) => d.marineIntelligence.score),
        borderColor: CHART_COLORS.currentTeal,
        backgroundColor: 'rgba(46,230,201,0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
        borderWidth: 2,
      }],
    },
    options: baseChartOptions({ yLabel: 'Score / 100' }),
  });
}

function renderWeatherChart(labels, series) {
  const ctx = qs('#weather-trend-chart');
  // eslint-disable-next-line no-new
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Temperature (\u00b0C)',
          data: series.map((d) => Number(d.weather.temperatureC.toFixed(1))),
          borderColor: CHART_COLORS.cautionAmber,
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: 'y',
        },
        {
          label: 'Rain Probability (%)',
          data: series.map((d) => Math.round(d.weather.rainProbabilityPct)),
          borderColor: CHART_COLORS.tideBlue,
          backgroundColor: 'transparent',
          borderDash: [4, 3],
          tension: 0.35,
          pointRadius: 0,
          borderWidth: 2,
          yAxisID: 'y1',
        },
      ],
    },
    options: baseChartOptions({ yLabel: '\u00b0C', y1Label: '% chance' }),
  });
}

load();
