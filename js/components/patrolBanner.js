import { el, icon } from '../utils/dom.js';

/**
 * patrolBanner.js
 * Full-width recommendation ticker. Styling scales with urgency level so a
 * duty officer can read priority from across the room, not just the text.
 * Environmental-suitability framing only — this never asserts illegal
 * activity, only how conducive conditions are to fishing activity in
 * general, leaving judgement calls to the officer.
 */

const LEVEL_ICON = {
  calm: 'check-circle',
  monitor: 'binoculars',
  priority: 'exclamation-triangle',
};

export function createPatrolBanner({ level, title, message, reasons = [] }) {
  const banner = el('div', { class: `patrol-banner glass-card patrol-banner--${level}` });

  const left = el('div', {
    class: 'patrol-banner__left',
    children: [
      el('div', { class: 'patrol-banner__icon', children: [icon(LEVEL_ICON[level] || 'binoculars')] }),
      el('div', {
        children: [
          el('div', { class: 'patrol-banner__title', children: [title] }),
          el('div', { class: 'patrol-banner__message', children: [message] }),
        ],
      }),
    ],
  });

  const reasonList = el('div', { class: 'patrol-banner__reasons' });
  reasons.forEach((reason) => {
    reasonList.append(el('span', { class: 'reason-chip', children: [reason] }));
  });

  banner.append(left, reasonList);
  return banner;
}
