import { coffee } from './context.js';
import { tr } from './copy.js';
import { escapeHtml } from '../components/components.js';
import { href } from '../../../../../packages/platform/src/router.js';
import { captureDrafts, restoreDrafts } from '../../../../../packages/ui/src/drafts.js';
import { render } from './navigation.js';
import { applyTheme, attempt } from './notifications.js';

export function isGallery() { return coffee.host?.dataset.design === 'gallery'; }

export function coffeeDesign() { return localStorage.getItem('daily:coffee-design') === 'classic' ? 'classic' : 'gallery'; }

export function galleryHeader(title, subtitle) {
  const logging = headerRoute('new', title, 'pageNewTitle');
  const history = headerRoute('history', title, 'pageHistoryTitle');
  const heading = logging ? tr('galleryLog') : title;
  const description = galleryDescription(logging, history, subtitle);
  const page = history ? 'coffeeNew' : 'coffeeHistory';
  const action = history ? tr('galleryLog') : tr('navHistory');
  return `<header class="page-header gallery-header"><div><h1>${escapeHtml(heading)}</h1><span>${escapeHtml(description)}</span></div>
    ${logging || history ? `<a class="gallery-page-action ${history ? 'primary' : ''}" href="${href({ page }, coffee.base)}">${escapeHtml(action)}</a>` : ''}</header>`;
}

function headerRoute(route, title, key) { return coffee.route.name === route && title === tr(key); }

function galleryDescription(logging, history, subtitle) {
  if (logging) return tr('galleryIntro');
  return history ? tr('galleryHistoryIntro') : subtitle;
}

export function designChoice() {
  return `<div class="coffee-design-choice"><label for="coffee-design">${escapeHtml(tr('galleryAppearance'))}</label>
    <select id="coffee-design"><option value="gallery" ${isGallery() ? 'selected' : ''}>Gallery</option><option value="classic" ${isGallery() ? '' : 'selected'}>${escapeHtml(tr('galleryClassic'))}</option></select></div>`;
}

export function wireDesignChoice() {
  coffee.host.querySelector('#coffee-design').addEventListener('change', event => attempt(() => {
    const drafts = captureDrafts(coffee.host);
    localStorage.setItem('daily:coffee-design', event.target.value);
    coffee.host.dataset.design = coffeeDesign();
    render();
    restoreDrafts(coffee.host, drafts);
    applyTheme();
    coffee.host.querySelector('#coffee-design').focus();
  }));
}

export function gallerySection(title, id) {
  const section = document.createElement('section');
  section.className = 'gallery-section';
  section.id = id;
  section.innerHTML = `<h2 tabindex="-1">${escapeHtml(title)}</h2><div class="gallery-fields"></div>`;
  return section;
}

export function galleryDisclosure(title, id) {
  const details = document.createElement('details');
  details.className = 'gallery-details';
  details.id = id;
  details.open = Boolean(coffee.ui[id]);
  details.innerHTML = `<summary>${escapeHtml(title)}</summary><div class="gallery-fields"></div>`;
  details.addEventListener('toggle', () => { coffee.ui[id] = details.open; });
  return details;
}
