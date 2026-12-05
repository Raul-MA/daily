import { equipmentTypes } from '../../backend/features/equipment-defaults.js';
import { tr } from './copy.js';

const keys = { machine: 'eqMachine', grinder: 'eqGrinder', portafilter: 'eqPortafilter', basket: 'eqBasket', tamper: 'eqTamper', wdt: 'eqWdt', distributor: 'eqDistributor', puckScreen: 'eqPuckScreen' };

export function equipmentCategoryLabel(category) {
  const original = equipmentTypes.find(([id, name]) => id === category.id && name === category.name);
  return original ? tr(keys[category.id]) : category.name;
}
