import { addEquipmentCategory, addEquipmentItem, getEquipmentCatalog, setEquipmentDefaults, updateEquipmentCategory, updateEquipmentItem } from '../../backend/features/equipment.js';
import { coffee } from './context.js';
import { renderSettings } from './settings.js';
import { captureDrafts, restoreDrafts } from '../../../../../packages/ui/src/drafts.js';
import { showToast, showToastKey } from './notifications.js';
import { DataConflictError } from '../../../../../packages/data/src/errors.js';

export function wireEquipmentSettings() {
  stampForms();
  const inventory = coffee.host.querySelector('.equipment-inventory');
  inventory.open = Boolean(coffee.ui.equipmentInventoryOpen);
  inventory.addEventListener('toggle', () => { coffee.ui.equipmentInventoryOpen = inventory.open; });
  const listen = (id, action) => coffee.host.querySelector(`#${id}`).addEventListener('submit', event => perform(event, () => action(new FormData(event.currentTarget))));
  listen('equipment-category-form', data => addEquipmentCategory(data.get('categoryName')));
  listen('equipment-item-form', data => addEquipmentItem(data.get('equipment-item-category'), data.get('equipmentName')));
  listen('equipment-defaults', data => setEquipmentDefaults(Object.fromEntries([...data].map(([id, value]) => [id.slice('default-'.length), value || null]))));
  coffee.host.querySelector('#equipment-item-category').addEventListener('change', event => { coffee.ui.equipmentCategory = event.target.value; });
  coffee.host.querySelectorAll('[data-equipment-category]').forEach(form => form.addEventListener('submit', event => perform(event, () => updateEquipmentCategory(form.dataset.equipmentCategory, { name: new FormData(form).get('name') }))));
  coffee.host.querySelectorAll('[data-equipment-item]').forEach(form => form.addEventListener('submit', event => perform(event, () => updateEquipmentItem(form.dataset.equipmentItem, { name: new FormData(form).get('name') }))));
  coffee.host.querySelectorAll('[data-equipment-archive]').forEach(button => button.addEventListener('click', event => perform(event, () => {
    const item = getEquipmentCatalog().items.find(item => item.id === button.dataset.equipmentArchive);
    updateEquipmentItem(item.id, { archived: !item.archived });
  })));
  coffee.host.querySelectorAll('[data-equipment-category-archive]').forEach(button => button.addEventListener('click', event => perform(event, () => {
    const category = getEquipmentCatalog().categories.find(category => category.id === button.dataset.equipmentCategoryArchive);
    updateEquipmentCategory(category.id, { archived: !category.archived });
  })));
}

function stampForms() {
  const stamp = JSON.stringify(getEquipmentCatalog());
  coffee.host.querySelectorAll('.equipment-manager form').forEach(form => { form.dataset.expectedEquipment = stamp; });
}

function perform(event, action) {
  event.preventDefault();
  const form = event.target.closest('form');
  try {
    if (form.dataset.expectedEquipment !== JSON.stringify(getEquipmentCatalog())) throw new DataConflictError();
    const drafts = captureDrafts(coffee.host).filter(draft => draft.id !== form.id);
    const expanded = coffee.host.querySelector('.equipment-inventory').open;
    action();
    renderSettings();
    restoreDrafts(coffee.host, drafts);
    stampForms();
    coffee.host.querySelector('.equipment-inventory').open = expanded;
    coffee.host.querySelector(`#${CSS.escape(form.id)} [type="submit"]`)?.focus({ preventScroll: true });
    showToastKey('eqSaved');
  } catch (error) { showToast(error.message); }
  finally { document.dispatchEvent(new Event('daily:form-state')); }
}
