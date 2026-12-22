import { initialEquipment, prepEquipment, equipmentSnapshot, frenchPressCategory, frenchPressCategoryId, methodUsesCategory } from './equipment-defaults.js';

export function upgradeEquipment(data) {
  const catalog = withFrenchPress(data.equipmentCatalog ?? initialEquipment(data.settings));
  const entries = data.entries.map(entry => fillLegacyEquipment(entry, catalog));
  return { ...data, equipmentCatalog: catalog, entries };
}

function withFrenchPress(catalog) {
  if (catalog.categories.some(category => category.id === frenchPressCategoryId)) return catalog;
  return { ...catalog, categories: [...catalog.categories, frenchPressCategory(catalog.categories)] };
}

function fillLegacyEquipment(entry, catalog) {
  const previous = entry.equipment ?? {};
  const equipment = { ...previous };
  for (const [id, fallback] of Object.entries(catalog.legacyDefaults)) {
    if (Object.hasOwn(previous, id) || !methodUsesCategory(entry.brew?.drinkType, id)) continue;
    equipment[id] = legacySelection(entry, id, fallback);
  }
  return { ...entry, equipment };
}

function legacySelection(entry, id, fallback) {
  if (!Object.hasOwn(prepEquipment, id)) return fallback;
  return entry.prep[prepEquipment[id]] === true ? fallback : null;
}

export function entryEquipment(input, previous, catalog) {
  if (previous && input === undefined) return structuredClone(previous);
  const choices = input ?? {};
  const retained = previous ?? {};
  const equipment = { ...retained };
  for (const category of selectionCategories(catalog, retained, choices, previous !== undefined)) {
    equipment[category.id] = categoryChoice(category, choices, retained, catalog);
  }
  if (Object.keys(choices).some(id => !catalog.categories.some(category => category.id === id))) throw new Error('Unknown equipment category.');
  return equipment;
}

function categoryChoice(category, choices, previous, catalog) {
  const fallback = Object.hasOwn(previous, category.id) ? previous[category.id] : category.defaultItemId;
  const choice = Object.hasOwn(choices, category.id) ? choices[category.id] : fallback;
  return resolveChoice(choice, category, previous[category.id], catalog);
}

function selectionCategories(catalog, previous, choices, editing) {
  return catalog.categories.filter(category => {
    const retained = Object.hasOwn(previous, category.id);
    const selected = Object.hasOwn(choices, category.id);
    return (!category.archived || retained || selected) && (!editing || retained || selected);
  });
}

function resolveChoice(choice, category, previous, catalog) {
  if (choice === null || choice === '') return null;
  const id = typeof choice === 'object' ? choice.itemId : choice;
  if (previous?.itemId === id) return previous;
  const item = availableItem(catalog, category, id);
  if (!item) throw new Error('Choose available equipment.');
  return equipmentSnapshot(category, item);
}

function availableItem(catalog, category, id) {
  if (category.archived) return null;
  return catalog.items.find(value => value.id === id && value.categoryId === category.id && !value.archived);
}

export function applyEntryEquipment(entry, input, previous, catalog) {
  const equipment = entryEquipment(input.equipment, previous?.equipment, catalog);
  for (const [category, flag] of Object.entries(prepEquipment)) {
    if (usesLegacyFlag(input, category, flag)) equipment[category] = legacyPrepChoice(entry.prep[flag], category, equipment[category], catalog);
    entry.prep[flag] = Boolean(equipment[category]);
  }
  entry.equipment = Object.fromEntries(Object.entries(equipment).filter(([id]) => methodUsesCategory(entry.brew.drinkType, id)));
}

function usesLegacyFlag(input, category, flag) {
  return !Object.hasOwn(input.equipment ?? {}, category) && Object.hasOwn(input.prep ?? {}, flag);
}

function legacyPrepChoice(used, id, previous, catalog) {
  if (!used) return null;
  if (previous) return previous;
  const category = catalog.categories.find(category => category.id === id);
  const item = catalog.items.find(item => item.categoryId === id && !item.archived);
  if (!category || category.archived || !item) throw new Error('Choose available equipment.');
  return equipmentSnapshot(category, item);
}

export function mergeEquipmentCatalog(current, incoming) {
  if (!incoming) return current;
  if (!current) return incoming;
  return {
    ...incoming, legacyDefaults: current.legacyDefaults,
    categories: mergeIds(current.categories, incoming.categories),
    items: mergeIds(current.items, incoming.items),
  };
}

function mergeIds(current, incoming) {
  const values = new Map(current.map(value => [value.id, value]));
  incoming.forEach(value => values.set(value.id, value));
  return [...values.values()];
}
