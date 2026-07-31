import { el, icon } from '../utils/dom.js';

/**
 * instrumentCard.js
 * A single reusable card primitive used everywhere on the dashboard that
 * needs "icon + title + one big value + a few meta rows" — Tide, Weather,
 * Wind, Wave, Current, Fishing Activity, Moon snapshot. Keeping one factory
 * means every card shares spacing, hover behaviour and accent styling
 * automatically instead of being re-implemented per module.
 *
 * @param {object} opts
 * @param {string} opts.variant     tide | weather | wind | wave | current | moon | fishing
 * @param {string} opts.iconName    Bootstrap Icons name (no `bi-` prefix)
 * @param {string} opts.title
 * @param {string} [opts.subtitle]
 * @param {string} opts.value       primary large value
 * @param {string} [opts.unit]
 * @param {{label:string, value:string}[]} [opts.meta]
 * @param {Node} [opts.visual]      optional custom visual (compass, dial, moon badge) shown top-right
 */
export function createInstrumentCard(opts) {
  const {
    variant, iconName, title, subtitle, value, unit, meta = [], visual,
  } = opts;

  const card = el('div', { class: `instrument-card glass-card instrument-card--${variant}` });

  const head = el('div', {
    class: 'instrument-card__head',
    children: [
      el('div', {
        class: 'instrument-card__title-group',
        children: [
          el('div', { class: 'instrument-card__icon', children: [icon(iconName)] }),
          el('div', {
            children: [
              el('div', { class: 'instrument-card__title', children: [title] }),
              subtitle ? el('div', { class: 'instrument-card__subtitle', children: [subtitle] }) : null,
            ].filter(Boolean),
          }),
        ],
      }),
      visual || null,
    ].filter(Boolean),
  });

  const primary = el('div', {
    class: 'instrument-card__primary',
    children: [
      el('span', { class: 'instrument-card__value', children: [value] }),
      unit ? el('span', { class: 'instrument-card__unit', children: [unit] }) : null,
    ].filter(Boolean),
  });

  card.append(head, primary);

  if (meta.length) {
    const metaWrap = el('div', { class: 'instrument-card__meta' });
    meta.forEach(({ label, value: v }) => {
      metaWrap.append(el('div', {
        class: 'meta-row',
        children: [
          el('span', { class: 'meta-row__label', children: [label] }),
          el('span', { class: 'meta-row__value', children: [v] }),
        ],
      }));
    });
    card.append(metaWrap);
  }

  return card;
}
