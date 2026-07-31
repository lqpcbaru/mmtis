import { el, icon } from '../utils/dom.js';
import { getMoonAge, getTideRegimeForAge, getPrincipalPhaseForAge } from '../utils/moonMath.js';
import { getHijriApprox } from '../services/hijriService.js';

/**
 * hijriCalendar.js
 * An interactive Gregorian month grid with a Hijri-date overlay on every
 * cell. Each day is colour-coded by the tide regime it normally produces
 * (spring vs neap), and the four principal phase days (New / First Quarter
 * / Full / Last Quarter) carry a moon-icon badge. Clicking a day opens a
 * small detail strip below the grid.
 */

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const PHASE_BADGE_ICON = { new: 'moon', 'first-quarter': 'moon', full: 'moon-fill', 'last-quarter': 'moon' };

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/**
 * Build the static shell (header with nav buttons + empty grid + legend +
 * detail strip mount point). Returns references the page controller uses
 * to re-populate the grid when the month changes.
 */
export function createHijriCalendarShell({ onPrev, onNext, onToday }) {
  const wrap = el('div', { class: 'hijri-calendar glass-card' });

  const header = el('div', { class: 'hijri-calendar__header' });
  const monthLabel = el('h2', { class: 'hijri-calendar__month-label' });
  const navGroup = el('div', { class: 'hijri-calendar__nav' });
  const prevBtn = el('button', { class: 'hijri-calendar__nav-btn', attrs: { type: 'button', 'aria-label': 'Previous month' }, children: [icon('chevron-left')] });
  const todayBtn = el('button', { class: 'hijri-calendar__today-btn', attrs: { type: 'button' }, children: ['Today'] });
  const nextBtn = el('button', { class: 'hijri-calendar__nav-btn', attrs: { type: 'button', 'aria-label': 'Next month' }, children: [icon('chevron-right')] });
  prevBtn.addEventListener('click', onPrev);
  nextBtn.addEventListener('click', onNext);
  todayBtn.addEventListener('click', onToday);
  navGroup.append(prevBtn, todayBtn, nextBtn);
  header.append(monthLabel, navGroup);

  const weekdayRow = el('div', { class: 'hijri-calendar__weekdays' });
  WEEKDAY_LABELS.forEach((d) => weekdayRow.append(el('span', { children: [d] })));

  const grid = el('div', { class: 'hijri-calendar__grid', attrs: { role: 'grid' } });

  const legend = el('div', {
    class: 'hijri-calendar__legend',
    children: [
      legendSwatch('spring', 'Spring Tide window'),
      legendSwatch('neap', 'Neap Tide window'),
      legendBadge('new', 'New Moon'),
      legendBadge('first-quarter', 'First Quarter'),
      legendBadge('full', 'Full Moon'),
      legendBadge('last-quarter', 'Last Quarter'),
    ],
  });

  const detailStrip = el('div', { class: 'hijri-day-detail', attrs: { style: 'display:none' } });

  wrap.append(header, weekdayRow, grid, legend, detailStrip);

  return {
    root: wrap, monthLabel, grid, detailStrip,
  };
}

function legendSwatch(regime, label) {
  return el('span', { class: 'legend-item', children: [el('i', { class: `legend-swatch legend-swatch--${regime}` }), label] });
}

function legendBadge(key, label) {
  return el('span', { class: 'legend-item', children: [icon(PHASE_BADGE_ICON[key], 'legend-badge-icon'), label] });
}

/**
 * Populate the grid for the given Gregorian year/month (0-indexed month).
 * @param {object} refs        from createHijriCalendarShell()
 * @param {number} year
 * @param {number} month       0-11
 * @param {(date:Date, meta:object)=>void} onSelectDay
 */
export async function renderMonth(refs, year, month, onSelectDay) {
  const { monthLabel, grid } = refs;
  const monthName = new Date(year, month, 1).toLocaleString('en-US', { month: 'long' });
  monthLabel.textContent = `${monthName} ${year}`;

  grid.innerHTML = '';

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = firstOfMonth.getDay();
  const today = new Date();

  for (let i = 0; i < leadingBlanks; i++) {
    grid.append(el('div', { class: 'hijri-day hijri-day--blank' }));
  }

  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d, 12, 0, 0); // noon avoids DST edge cases
    days.push({ date, hijri: getHijriApprox(date) });
  }

  days.forEach(({ date, hijri }) => {
    const age = getMoonAge(date);
    const regime = getTideRegimeForAge(age);
    const principal = getPrincipalPhaseForAge(age);
    const isToday = isSameDay(date, today);

    const cell = el('button', {
      class: `hijri-day hijri-day--${regime}${isToday ? ' hijri-day--today' : ''}${principal ? ' hijri-day--principal' : ''}`,
      attrs: { type: 'button' },
    });

    cell.append(
      el('span', { class: 'hijri-day__greg', children: [String(date.getDate())] }),
      el('span', { class: 'hijri-day__hijri mono', children: [`${hijri.day} ${hijri.monthName.slice(0, 3)}`] }),
    );
    if (principal) {
      cell.append(icon(PHASE_BADGE_ICON[principal.key], 'hijri-day__badge'));
    }

    cell.addEventListener('click', () => onSelectDay(date, { hijri, age, regime, principal, isToday }));
    grid.append(cell);
  });
}

/** Render the detail strip shown below the grid when a day is clicked. */
export function renderDayDetail(container, date, meta) {
  const { hijri, regime, principal } = meta;
  container.style.display = '';
  container.innerHTML = '';
  container.append(
    el('div', {
      class: 'hijri-day-detail__row',
      children: [
        el('strong', { children: [date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })] }),
        el('span', { class: 'mono', children: [`${hijri.label}`] }),
      ],
    }),
    el('div', {
      class: 'hijri-day-detail__row',
      children: [
        el('span', { children: [`Normally produces a `, el('strong', { children: [regime === 'spring' ? 'Spring Tide' : 'Neap Tide'] })] }),
        principal ? el('span', { children: [`\u2014 ${principal.label} (\u00b1${principal.distance.toFixed(1)} days)`] }) : el('span', { class: 'text-muted', children: ['Between principal phases'] }),
      ],
    }),
  );
}
