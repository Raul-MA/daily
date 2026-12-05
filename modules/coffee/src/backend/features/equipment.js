import { readData, writeData } from '../core/storage.js';
import { createId } from '../core/id.js';
import { upgradeEquipment } from './equipment-model.js';
import { equipmentErrors } from './equipment-validation.js';

export function getEquipmentCatalog() { return upgradeEquipment(readData()).equipmentCatalog; }

function saveCatalog(change) {
  const data = structuredClone(upgradeEquipment(readData()));
  const result = change(data.equipmentCatalog);
  const errors = equipmentErrors(data);
  if (errors.length) throw new Error(errors.join(' '));
  writeData(data);
  return result;
}

function validName(name) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 160) throw new Error('Enter an equipment name.');
  return name.trim();
}

export function addEquipmentCategory(name) {
  const label = validName(name);
  return saveCatalog(catalog => {
    if (catalog.categories.some(value => value.name.toLowerCase() === label.toLowerCase())) throw new Error('This equipment category already exists.');
    const category = { id: createId(), name: label, defaultItemId: null, archived: false };
    catalog.categories.push(category);
    return category;
  });
}

export function addEquipmentItem(categoryId, name) {
  const label = validName(name);
  return saveCatalog(catalog => {
    const category = catalog.categories.find(value => value.id === categoryId && !value.archived);
    if (!category) throw new Error('Unknown equipment category.');
    if (catalog.items.some(value => value.categoryId === categoryId && value.name.toLowerCase() === label.toLowerCase())) throw new Error('This equipment item already exists.');
    const item = { id: createId(), categoryId, name: label, archived: false };
    catalog.items.push(item);
    return item;
  });
}

export function updateEquipmentCategory(id, patch) {
  return saveCatalog(catalog => {
    const category = catalog.categories.find(value => value.id === id);
    if (!category) throw new Error('Unknown equipment category.');
    if (Object.hasOwn(patch, 'name')) category.name = validName(patch.name);
    if (Object.hasOwn(patch, 'defaultItemId')) category.defaultItemId = patch.defaultItemId;
    if (Object.hasOwn(patch, 'archived')) category.archived = patch.archived;
    if (category.archived) category.defaultItemId = null;
    return category;
  });
}

export function updateEquipmentItem(id, patch) {
  return saveCatalog(catalog => {
    const item = catalog.items.find(value => value.id === id);
    if (!item) throw new Error('Choose available equipment.');
    if (Object.hasOwn(patch, 'name')) item.name = validName(patch.name);
    if (Object.hasOwn(patch, 'archived')) item.archived = patch.archived;
    if (item.archived) catalog.categories.forEach(category => { if (category.defaultItemId === id) category.defaultItemId = null; });
    return item;
  });
}

export function setEquipmentDefaults(defaults) {
  return saveCatalog(catalog => {
    for (const category of catalog.categories) {
      if (Object.hasOwn(defaults, category.id)) category.defaultItemId = defaults[category.id];
    }
    return catalog;
  });
}
