import { getEquipmentCatalog } from '../../backend/features/equipment.js';
import { entryEquipment } from '../../backend/features/equipment-model.js';
import { updateMethodFields, currentDrinkType } from './method.js';
import { prepEquipment, isFrenchPress, frenchPressCategoryId } from '../../backend/features/equipment-defaults.js';
import { coffee } from './context.js';
import { tr } from './copy.js';
import { equipmentCategoryLabel } from './equipment-copy.js';
import { escapeHtml, selectInput } from '../components/components.js';
import { detailSection } from './format.js';

export function mountEquipmentForm(entry) {
  const catalog = getEquipmentCatalog();
  const selected = entryEquipment(undefined, entry?.equipment, catalog);
  const categories = catalog.categories.filter(category => !category.archived || selected[category.id]);
  const panel = document.createElement('details');
  panel.className = 'equipment-log';
  panel.dataset.newEntry = entry ? 'false' : 'true';
  panel.open = Boolean(coffee.ui.equipmentOpen);
  panel.innerHTML = `<summary>${escapeHtml(tr('eqTitle'))}<span>${escapeHtml(equipmentSummary(selected, entry))}</span></summary>
    <p class="quiet">${escapeHtml(tr(entry ? 'eqEditHint' : 'eqLogHint'))}</p><div class="equipment-fields">${categories.map(category => gearField(category, selected[category.id], catalog)).join('')}</div>`;
  const main = coffee.host.querySelector('#gallery-coffee') ?? coffee.host.querySelector('#entry-form > .specimen-section');
  main.after(panel);
  panel.addEventListener('toggle', () => { coffee.ui.equipmentOpen = panel.open; });
  panel.addEventListener('change', event => syncPrep(event.target));
  wirePrepToggles();
  refreshEquipmentForm();
}

function summaryCategory() {
  return isFrenchPress(currentDrinkType()) ? frenchPressCategoryId : 'machine';
}

function overrideCategory() {
  return isFrenchPress(currentDrinkType()) ? frenchPressCategoryId : 'portafilter';
}

function equipmentSummary(selected, entry) {
  const category = entry ? 'portafilter' : summaryCategory();
  return selected[category]?.itemName ?? tr('eqNone');
}

function gearField(category, selected, catalog) {
  const items = catalog.items.filter(item => item.categoryId === category.id && (!item.archived || selected?.itemId === item.id));
  const label = equipmentCategoryLabel(category);
  const options = [{ value: '', label: tr('eqNone') }, ...items.map(item => ({ value: item.id, label: item.name }))];
  return `<div class="equipment-field" data-category="${escapeHtml(category.id)}"><label for="equipment-${category.id}">${escapeHtml(label)}</label>${selectInput({ id: `equipment-${category.id}`, value: selected?.itemId ?? '', options })}</div>`;
}

function syncPrep(select) {
  for (const [category, flag] of Object.entries(prepEquipment)) {
    if (select.id !== `equipment-${category}`) continue;
    const control = coffee.host.querySelector(`#${flag}`);
    if (control) control.checked = Boolean(select.value);
  }
  refreshEquipmentForm();
}

function wirePrepToggles() {
  for (const [category, flag] of Object.entries(prepEquipment)) {
    coffee.host.querySelector(`#${flag}`)?.addEventListener('change', event => {
      const select = coffee.host.querySelector(`#equipment-${category}`);
      if (!select) return;
      select.value = event.target.checked ? select.querySelector('option[value]:not([value=""])')?.value ?? '' : '';
    });
  }
}

function updateGrinderLabel() {
  const select = coffee.host.querySelector('#equipment-grinder');
  const label = coffee.host.querySelector('#grindSetting-label');
  if (!select || !label) return;
  label.textContent = select.value ? `${tr('eqGrind')} · ${select.selectedOptions[0].textContent}` : tr('eqGrind');
}

export function refreshEquipmentForm() {
  updateGrinderLabel();
  updateMethodFields();
  const select = coffee.host.querySelector(isFrenchPress(currentDrinkType()) ? `#equipment-${frenchPressCategoryId}` : '#equipment-portafilter');
  const summary = coffee.host.querySelector('.equipment-log > summary > span');
  if (summary && coffee.host.querySelector('.equipment-log')?.dataset.newEntry === 'true') {
    summary.textContent = newEntrySummary();
  } else if (select && summary) {
    summary.textContent = select.value ? select.selectedOptions[0].textContent : tr('eqNone');
  }
}

function defaultSummary() {
  const select = coffee.host.querySelector(`#equipment-${summaryCategory()}`);
  return select?.value ? select.selectedOptions[0].textContent : tr('eqNone');
}

function newEntrySummary() {
  const activeCategory = overrideCategory();
  const activeSelect = coffee.host.querySelector(`#equipment-${activeCategory}`);
  const catalog = getEquipmentCatalog();
  const defaultCategory = catalog.categories.find(category => category.id === summaryCategory());
  const defaultItemId = defaultCategory?.defaultItemId;
  if (activeSelect?.value && activeSelect.value !== defaultItemId) return activeSelect.selectedOptions[0].textContent;
  return defaultSummary();
}

export function readEquipment(form) {
  return Object.fromEntries([...form.querySelectorAll('.equipment-log select')].filter(select => !select.closest('[hidden]')).map(select => [select.id.slice('equipment-'.length), select.value || null]));
}

export function equipmentPrep(data, previous) {
  const prep = { ...previous };
  for (const [category, flag] of Object.entries(prepEquipment)) {
    if (data.has(`equipment-${category}`)) prep[flag] = Boolean(data.get(`equipment-${category}`));
  }
  return prep;
}

export function equipmentDetail(entry) {
  const catalog = getEquipmentCatalog();
  const items = Object.entries(entry.equipment ?? {}).map(([id, value]) => {
    const category = catalog.categories.find(category => category.id === id);
    return [equipmentCategoryLabel({ id, name: value?.categoryName ?? category?.name ?? id }), value?.itemName ?? tr('eqNone')];
  });
  return detailSection(tr('eqUsed'), '', items);
}
