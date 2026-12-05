function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function id(value) { return typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value) && !['__proto__', 'prototype', 'constructor'].includes(value); }
function name(value) { return typeof value === 'string' && value.trim().length > 0 && value.length <= 160; }
function unique(values) { return new Set(values).size === values.length; }
function category(value) { return object(value) && id(value.id) && name(value.name) && typeof value.archived === 'boolean' && (value.defaultItemId === null || id(value.defaultItemId)); }
function item(value) { return object(value) && id(value.id) && id(value.categoryId) && name(value.name) && typeof value.archived === 'boolean'; }
function snapshot(value) { return value === null || object(value) && id(value.itemId) && name(value.itemName) && name(value.categoryName); }

export function equipmentErrors(data) {
  const catalog = data.equipmentCatalog;
  if (catalog === undefined) return data.entries.some(entry => entry.equipment && Object.values(entry.equipment).some(Boolean)) ? ['Invalid equipment data.'] : [];
  if (!catalogShape(catalog)) return ['Invalid equipment data.'];
  if (!catalogReferences(catalog)) return ['Invalid equipment data.'];
  if (!data.entries.every(entry => validEquipment(entry.equipment, catalog))) return ['Invalid equipment data.'];
  return [];
}

function catalogShape(value) {
  if (!object(value) || value.version !== 1 || !Array.isArray(value.categories) || !Array.isArray(value.items)) return false;
  return value.categories.every(category) && value.items.every(item) && object(value.legacyDefaults);
}

function catalogReferences(catalog) {
  if (!unique(catalog.categories.map(value => value.id)) || !unique(catalog.items.map(value => value.id))) return false;
  if (!unique(catalog.categories.map(value => value.name.trim().toLowerCase()))) return false;
  if (!unique(catalog.items.map(value => `${value.categoryId}:${value.name.trim().toLowerCase()}`))) return false;
  if (!catalog.items.every(value => catalog.categories.some(category => category.id === value.categoryId))) return false;
  return catalog.categories.every(value => validDefault(value, catalog)) && validEquipment(catalog.legacyDefaults, catalog);
}

function validDefault(category, catalog) {
  if (category.defaultItemId === null) return true;
  return !category.archived && catalog.items.some(item => item.id === category.defaultItemId && item.categoryId === category.id && !item.archived);
}

function validEquipment(equipment, catalog) {
  if (equipment === undefined || equipment === null) return true;
  if (!object(equipment)) return false;
  return Object.entries(equipment).every(([key, value]) => {
    if (!id(key) || !snapshot(value) || !catalog.categories.some(category => category.id === key)) return false;
    return value === null || catalog.items.some(item => item.id === value.itemId && item.categoryId === key);
  });
}
