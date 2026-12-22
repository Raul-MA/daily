export const prepEquipment = { wdt: 'wdtUsed', distributor: 'distributorUsed', puckScreen: 'puckScreenUsed' };
export const equipmentTypes = [
  ['machine', 'Machine', 'Gaggia Classic'], ['grinder', 'Grinder', 'DF54'],
  ['portafilter', 'Portafilter', 'Regular Gaggia'], ['basket', 'Basket', 'Gaggia Classic basket'],
  ['tamper', 'Tamper', 'Gaggia tamper'], ['wdt', 'WDT', 'WDT'],
  ['distributor', 'Distributor', 'Distributor'], ['puckScreen', 'Puck screen', 'Puck screen'],
];

export const frenchPressCategoryId = 'frenchPress';
const pressCategories = ['grinder', frenchPressCategoryId];

export function isFrenchPress(drinkType) { return drinkType === 'french_press'; }

export function methodUsesCategory(drinkType, categoryId) {
  return isFrenchPress(drinkType) ? pressCategories.includes(categoryId) : categoryId !== frenchPressCategoryId;
}

export function frenchPressCategory(categories = []) {
  const taken = categories.some(category => category.name.trim().toLowerCase() === 'french press');
  return { id: frenchPressCategoryId, name: taken ? 'French Press (built-in)' : 'French Press', defaultItemId: null, archived: false };
}

export function equipmentSnapshot(category, item) {
  return item ? { itemId: item.id, itemName: item.name, categoryName: category.name } : null;
}

export function initialEquipment(settings) {
  const items = equipmentTypes.map(([id, , name]) => ({ id: `equipment-${id}-original`, categoryId: id, name, archived: false }));
  items.push({ id: 'equipment-portafilter-bottomless', categoryId: 'portafilter', name: 'Bottomless portafilter', archived: false });
  const categories = equipmentTypes.map(([id, name]) => {
    const defaultItemId = Object.hasOwn(prepEquipment, id) ? null : `equipment-${id}-original`;
    return { id, name, defaultItemId: id === 'wdt' && settings.tools.wdt ? 'equipment-wdt-original' : defaultItemId, archived: false };
  });
  categories.push(frenchPressCategory(categories));
  return { version: 1, categories, items, legacyDefaults: Object.fromEntries(categories.map(category => [category.id, equipmentSnapshot(category, items.find(item => item.categoryId === category.id))])) };
}
