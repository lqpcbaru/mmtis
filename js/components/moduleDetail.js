import { el, icon } from '../utils/dom.js';

/**
 * moduleDetail.js
 * Small shared builders for the "module-detail" panel pattern used across
 * every Phase 2/3 module page (Moon, Tide, Weather, Wind, Wave): a header
 * with a title/description and a headline stat, followed by a row of
 * labelled facts. Centralising this avoids re-implementing the same
 * card markup five times.
 */

/** A single labelled fact — used inside .detail-grid or standalone. */
export function detailRow(label, iconName, value) {
  return el('div', {
    class: 'detail-row',
    children: [
      el('div', { class: 'detail-row__label', children: [icon(iconName), el('span', { children: [label] })] }),
      el('p', { class: 'detail-row__value', children: [value] }),
    ],
  });
}

/**
 * The head of a module-detail card: title + description on the left, a
 * headline stat (e.g. "68% Illumination", "1.42 m Current Height") on the
 * right.
 */
export function detailHead({ title, description, statValue, statLabel }) {
  return el('div', {
    class: 'module-detail__head',
    children: [
      el('div', {
        children: [
          el('h2', { class: 'module-detail__title', children: [title] }),
          description ? el('p', { class: 'module-detail__desc', children: [description] }) : null,
        ].filter(Boolean),
      }),
      statValue !== undefined ? el('div', {
        class: 'module-detail__stat',
        children: [
          el('span', { class: 'module-detail__stat-value', children: [statValue] }),
          el('span', { class: 'module-detail__stat-label', children: [statLabel] }),
        ],
      }) : null,
    ].filter(Boolean),
  });
}

/** One card in the "What happens / Fishing impact / Enforcement impact" triplet. */
export function impactNote({ variant, iconName, label, text }) {
  return el('div', {
    class: `impact-note impact-note--${variant}`,
    children: [
      el('div', { class: 'impact-note__label', children: [icon(iconName), el('span', { children: [label] })] }),
      el('p', { children: [text] }),
    ],
  });
}
