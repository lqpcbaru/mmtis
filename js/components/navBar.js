import { el, icon } from '../utils/dom.js';

/**
 * navBar.js
 * Secondary tab bar shown beneath the bridge strip on every page, so the
 * dashboard and the Phase 2 modules (Moon Wheel, Hijri Timeline) feel like
 * one console rather than disconnected pages. `basePath` lets the same
 * component resolve correct links whether it's mounted at the project root
 * (index.html) or one level down (pages/*.html).
 *
 * @param {object} opts
 * @param {'dashboard'|'moon'|'hijri'|'tide'|'weather'|'wind'|'wave'|'map'|'trends'} opts.active
 * @param {string} [opts.basePath] e.g. '' at root, '../' inside /pages
 */
export function createNavBar({ active, basePath = '' }) {
  const items = [
    { key: 'dashboard', label: 'Dashboard', href: `${basePath}index.html`, iconName: 'speedometer2' },
    { key: 'moon', label: 'Moon Wheel', href: `${basePath}pages/moon.html`, iconName: 'moon-stars' },
    { key: 'hijri', label: 'Hijri Timeline', href: `${basePath}pages/hijri.html`, iconName: 'calendar-week' },
    { key: 'tide', label: 'Tide', href: `${basePath}pages/tide.html`, iconName: 'water' },
    { key: 'weather', label: 'Weather', href: `${basePath}pages/weather.html`, iconName: 'cloud-sun' },
    { key: 'wind', label: 'Wind', href: `${basePath}pages/wind.html`, iconName: 'wind' },
    { key: 'wave', label: 'Wave', href: `${basePath}pages/wave.html`, iconName: 'tsunami' },
    { key: 'map', label: 'Map', href: `${basePath}pages/map.html`, iconName: 'geo-alt' },
    { key: 'trends', label: 'Trends', href: `${basePath}pages/trends.html`, iconName: 'graph-up' },
  ];

  const nav = el('nav', { class: 'nav-bar', attrs: { 'aria-label': 'Module navigation' } });

  items.forEach((item) => {
    const isActive = item.key === active;
    nav.append(el('a', {
      class: `nav-bar__link${isActive ? ' nav-bar__link--active' : ''}`,
      attrs: { href: item.href, ...(isActive ? { 'aria-current': 'page' } : {}) },
      children: [icon(item.iconName), el('span', { children: [item.label] })],
    }));
  });

  return nav;
}
