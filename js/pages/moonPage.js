/**
 * moonPage.js
 * Controller for pages/moon.html (Phase 2 — Moon Module).
 * Renders the nav bar, builds the wheel centered on today's live phase, and
 * wires node clicks to the detail panel. Defaults to today's phase on load.
 */

import { qs } from '../utils/dom.js';
import { getMoonSnapshot } from '../utils/moonMath.js';
import { createNavBar } from '../components/navBar.js';
import { createMoonWheel } from '../components/moonWheel.js';
import { renderMoonDetail } from '../components/moonDetailPanel.js';

const navRoot = qs('#nav-root');
const wheelRoot = qs('#moon-wheel-root');
const detailRoot = qs('#moon-detail-root');

navRoot.append(createNavBar({ active: 'moon', basePath: '../' }));

const today = getMoonSnapshot(new Date());
let activeKey = today.phase.key;

function mountWheel() {
  wheelRoot.innerHTML = '';
  wheelRoot.append(createMoonWheel({
    activeKey,
    today,
    onSelect: (key) => {
      activeKey = key;
      mountWheel();
      renderMoonDetail(detailRoot, activeKey);
    },
  }));
}

mountWheel();
renderMoonDetail(detailRoot, activeKey);
