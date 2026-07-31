/**
 * chartTheme.js
 * Chart.js renders to a <canvas>, which can't resolve CSS custom
 * properties — every color has to be a literal string. These mirror the
 * palette in styles/variables.css so the charts don't visually clash with
 * the rest of the console. Keep in sync manually if the palette changes.
 */

export const CHART_COLORS = {
  moonlight: '#eef3f9',
  haze300: '#a9bccd',
  haze500: '#6b8199',
  gridLine: 'rgba(140, 180, 210, 0.12)',
  currentTeal: '#2ee6c9',
  tideBlue: '#4a8fe0',
  patrolCoral: '#ff7a59',
  cautionAmber: '#ffb648',
};

/** Base Chart.js options shared by every trend chart on the Trends page. */
export function baseChartOptions({ yLabel = '', y1Label = null } = {}) {
  const scales = {
    x: {
      grid: { color: CHART_COLORS.gridLine },
      ticks: { color: CHART_COLORS.haze500, font: { family: 'IBM Plex Mono', size: 10 } },
    },
    y: {
      title: { display: !!yLabel, text: yLabel, color: CHART_COLORS.haze300 },
      grid: { color: CHART_COLORS.gridLine },
      ticks: { color: CHART_COLORS.haze500, font: { family: 'IBM Plex Mono', size: 10 } },
    },
  };
  if (y1Label) {
    scales.y1 = {
      position: 'right',
      title: { display: true, text: y1Label, color: CHART_COLORS.haze300 },
      grid: { display: false },
      ticks: { color: CHART_COLORS.haze500, font: { family: 'IBM Plex Mono', size: 10 } },
    };
  }

  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: CHART_COLORS.haze300, font: { family: 'Inter', size: 12 } },
      },
      tooltip: {
        backgroundColor: '#101e30',
        borderColor: 'rgba(140, 180, 210, 0.2)',
        borderWidth: 1,
        titleColor: CHART_COLORS.moonlight,
        bodyColor: CHART_COLORS.haze300,
        padding: 10,
      },
    },
    scales,
  };
}
