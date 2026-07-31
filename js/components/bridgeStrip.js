import { el, icon } from '../utils/dom.js';
import { createMoonBadge } from './moonBadge.js';

/**
 * bridgeStrip.js
 * The dashboard's top instrument bar: brand mark on the left, live
 * date / Hijri date / moon-phase readouts on the right — the same role a
 * ship's bridge clock-and-almanac panel plays for a watch officer.
 */

export function createBridgeStrip({ gregorianLabel, hijriLabel, moonPhaseName, illumination, waxing }) {
  const strip = el('header', { class: 'bridge-strip glass-card' });

  const brand = el('div', {
    class: 'brand',
    children: [
      el('div', { class: 'brand__mark', children: [icon('compass')] }),
      el('div', {
        children: [
          el('div', { class: 'brand__title', children: ['MMTIS'] }),
          el('div', { class: 'brand__subtitle', children: ['Marine Moon & Tide Intelligence'] }),
        ],
      }),
    ],
  });

  const readouts = el('div', { class: 'readouts' });

  readouts.append(
    buildReadout({ iconName: 'calendar3', label: 'Gregorian', value: gregorianLabel }),
    buildReadout({ iconName: 'moon-stars', label: 'Hijri', value: hijriLabel }),
    buildMoonReadout({ moonPhaseName, illumination, waxing }),
  );

  strip.append(brand, readouts);
  return strip;
}

function buildReadout({ iconName, label, value }) {
  return el('div', {
    class: 'readout',
    children: [
      icon(iconName, 'readout__icon'),
      el('div', {
        children: [
          el('span', { class: 'readout__label', children: [label] }),
          el('span', { class: 'readout__value mono', children: [value] }),
        ],
      }),
    ],
  });
}

function buildMoonReadout({ moonPhaseName, illumination, waxing }) {
  return el('div', {
    class: 'readout',
    children: [
      createMoonBadge({ illumination, waxing }),
      el('div', {
        children: [
          el('span', { class: 'readout__label', children: ['Moon Phase'] }),
          el('span', { class: 'readout__value mono', children: [`${moonPhaseName} · ${Math.round(illumination * 100)}%`] }),
        ],
      }),
    ],
  });
}
