/**
 * dom.js
 * Minimal, dependency-free DOM helpers used by every component.
 * Kept intentionally small — MMTIS renders with vanilla ES modules,
 * no framework runtime required.
 */

/** Query a single element within an optional root. */
export const qs = (selector, root = document) => root.querySelector(selector);

/** Query all matching elements, returned as a real array. */
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/**
 * Create an element with attributes, class list and children in one call.
 * @param {string} tag
 * @param {object} [opts]
 * @param {string} [opts.class]
 * @param {object} [opts.attrs]
 * @param {string} [opts.html]
 * @param {(Node|string)[]} [opts.children]
 * @returns {HTMLElement}
 */
export function el(tag, opts = {}) {
  const node = document.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.attrs) {
    for (const [key, value] of Object.entries(opts.attrs)) {
      if (value !== null && value !== undefined) node.setAttribute(key, value);
    }
  }
  if (opts.html !== undefined) node.innerHTML = opts.html;
  if (opts.children) {
    for (const child of opts.children) {
      node.append(child instanceof Node ? child : document.createTextNode(child));
    }
  }
  return node;
}

/** Build an inline SVG element from a raw markup string (namespaced correctly). */
export function svgFromString(markup) {
  const wrapper = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wrapper.outerHTML = markup;
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstChild;
}

/** Mount a Bootstrap Icon <i> element by icon name (without the `bi-` prefix). */
export function icon(name, extraClass = '') {
  return el('i', { class: `bi bi-${name} ${extraClass}`.trim(), attrs: { 'aria-hidden': 'true' } });
}

/** Replace the contents of a container with skeleton placeholder blocks. */
export function renderSkeleton(container, lines = 3) {
  container.innerHTML = '';
  for (let i = 0; i < lines; i++) {
    const w = 40 + Math.round(Math.random() * 50);
    container.append(el('div', { class: 'skeleton skeleton-text', attrs: { style: `width:${w}%` } }));
  }
}

/** Simulate an async data fetch latency so loading skeletons are visible
 *  and the code path matches what real API calls will look like in later phases. */
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
