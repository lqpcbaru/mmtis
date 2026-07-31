/**
 * hijriPage.js
 * Controller for pages/hijri.html (Phase 2 — Hijri Timeline module).
 * Owns the currently displayed Gregorian month and re-renders the grid on
 * prev/next/today navigation.
 */

import { qs } from '../utils/dom.js';
import { createNavBar } from '../components/navBar.js';
import { createHijriCalendarShell, renderMonth, renderDayDetail } from '../components/hijriCalendar.js';

const navRoot = qs('#nav-root');
const calendarRoot = qs('#hijri-calendar-root');

navRoot.append(createNavBar({ active: 'hijri', basePath: '../' }));

const now = new Date();
let viewYear = now.getFullYear();
let viewMonth = now.getMonth();

const refs = createHijriCalendarShell({
  onPrev: () => changeMonth(-1),
  onNext: () => changeMonth(1),
  onToday: () => {
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    draw();
  },
});
calendarRoot.append(refs.root);

function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
  if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
  draw();
}

function draw() {
  renderMonth(refs, viewYear, viewMonth, (date, meta) => renderDayDetail(refs.detailStrip, date, meta));
}

draw();
