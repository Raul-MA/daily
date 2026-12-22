import { equipmentTypes, frenchPressCategoryId } from '../../backend/features/equipment-defaults.js';
import { tr } from './copy.js';

const keys = { machine: 'eqMachine', grinder: 'eqGrinder', portafilter: 'eqPortafilter', basket: 'eqBasket', tamper: 'eqTamper', wdt: 'eqWdt', distributor: 'eqDistributor', puckScreen: 'eqPuckScreen', [frenchPressCategoryId]: 'eqFrenchPress' };

export function equipmentCategoryLabel(category) {
  const original = equipmentTypes.find(([id, name]) => id === category.id && name === category.name) || (category.id === frenchPressCategoryId && category.name === 'French Press');
  return original ? tr(keys[category.id]) : category.name;
}
