import { coffee } from './context.js';
import { tr } from './copy.js';
import { gallerySection, galleryDisclosure, isGallery } from './gallery-layout.js';
import { wireQuickBeans } from './gallery-beans.js';

function moveRows(target, ids) {
  for (const id of ids) {
    const row = coffee.host.querySelector(`#${id}`)?.closest('.field-row');
    if (row) target.querySelector('.gallery-fields').append(row);
  }
}

function moveRemaining(target, source) {
  target.querySelector('.gallery-fields').append(...source.querySelector('.section-body').children);
}

function column(...sections) {
  const container = document.createElement('div');
  container.className = 'gallery-column';
  container.append(...sections);
  return container;
}

function arrangeInputs() {
  const unit = coffee.host.querySelector('#yieldUnit');
  const row = unit.closest('.field-row');
  unit.setAttribute('aria-label', tr('labelYieldUnit'));
  const control = coffee.host.querySelector('#yieldValue').closest('.field-control');
  control.classList.add('gallery-yield-control');
  control.append(unit);
  row.remove();
  const add = coffee.host.querySelector('#manage-beans');
  coffee.host.querySelector('#beanSearch').closest('.field-row').querySelector('.field-label-row').append(add);
  coffee.host.querySelector('#beanSearch').closest('.field-row').querySelector('.field-hint').textContent = tr('galleryBeanHint');
}

function jumpLinks(sections) {
  const nav = document.createElement('nav');
  nav.className = 'gallery-jumps';
  nav.setAttribute('aria-label', tr('gallerySections'));
  for (const section of sections) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = section.querySelector('h2').textContent;
    button.addEventListener('click', () => {
      section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
      section.querySelector('h2').focus({ preventScroll: true });
    });
    nav.append(button);
  }
  return nav;
}

export function enhanceEntryForm() {
  if (!isGallery()) return;
  const form = coffee.host.querySelector('#entry-form');
  const original = [...form.querySelectorAll(':scope > .specimen-section')];
  const [, , prep, brew, visual, taste] = original;
  const main = gallerySection(tr('galleryCoffee'), 'gallery-coffee');
  const measurements = gallerySection(tr('sectionBrew'), 'gallery-brew');
  const tasting = gallerySection(tr('sectionTaste'), 'gallery-taste');
  const preparation = galleryDisclosure(tr('galleryPreparation'), 'gallery-preparation');
  const appearance = galleryDisclosure(tr('galleryAppearanceNotes'), 'gallery-appearance');
  const detail = galleryDisclosure(tr('galleryTasteDetails'), 'gallery-taste-details');
  moveRows(main, ['beanSearch', 'drinkType', 'brewedAt']);
  moveRows(measurements, ['doseG', 'yieldValue', 'yieldUnit', 'grindSetting', 'shotTimeSeconds']);
  moveRows(preparation, ['roastDate']);
  moveRows(tasting, ['tastingNotes', 'overallScore']);
  moveRemaining(measurements, brew);
  moveRemaining(preparation, prep);
  moveRemaining(appearance, visual);
  moveRemaining(detail, taste);
  original.forEach(section => section.remove());
  const actions = form.querySelector('.action-row');
  form.prepend(jumpLinks([main, measurements, tasting]), column(main, measurements), column(tasting, preparation, appearance, detail));
  form.classList.add('gallery-form');
  actions.classList.add('gallery-save');
  const error = document.createElement('p');
  error.id = 'gallery-entry-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;
  actions.before(error);
  coffee.host.querySelector('#manage-beans').textContent = tr('galleryAddBeans');
  arrangeInputs();
  coffee.host.querySelector('#grindSetting-label').textContent = tr('galleryGrind');
  coffee.host.querySelector('#ratio-preview').parentElement.title = tr('galleryRatioHelp');
  actions.querySelector('[type=submit]').textContent = coffee.route.name === 'edit' ? tr('buttonSaveChanges') : tr('gallerySave');
  const reminder = coffee.host.querySelector('.backup-banner');
  if (reminder) form.after(reminder);
  wireQuickBeans();
}

export function showEntryError(message) {
  const error = coffee.host.querySelector('#gallery-entry-error');
  if (!error) return;
  error.textContent = message;
  error.hidden = false;
}
