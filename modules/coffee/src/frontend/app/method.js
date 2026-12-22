import { coffee } from './context.js';
import { tr } from './copy.js';
import { isFrenchPress, methodUsesCategory } from '../../backend/features/equipment-defaults.js';

export function currentDrinkType() {
  return coffee.host.querySelector('#drinkType')?.value || 'espresso';
}

function showFor(element, press) {
  element.hidden = (element.dataset.method === 'press') !== press;
}

function toggleYieldUnit(press) {
  const unit = coffee.host.querySelector('#yieldUnit');
  if (!unit) return;
  const grams = unit.querySelector('option[value="g"]');
  if (grams) grams.disabled = press;
  if (press) unit.value = 'ml';
}

function toggleContainers() {
  coffee.host.querySelectorAll('.specimen-section, .gallery-details').forEach(container => {
    if (!container.querySelector('[data-method]')) return;
    const rows = [...container.querySelectorAll('.field-row')];
    container.hidden = rows.length > 0 && rows.every(row => row.closest('[data-method][hidden]'));
  });
}

export function updateMethodFields() {
  const type = currentDrinkType();
  const press = isFrenchPress(type);
  coffee.host.querySelectorAll('[data-method]').forEach(element => showFor(element, press));
  coffee.host.querySelectorAll('.equipment-field[data-category]').forEach(element => {
    element.hidden = !methodUsesCategory(type, element.dataset.category);
  });
  const label = coffee.host.querySelector('#yieldValue-label');
  if (label) label.textContent = tr(press ? 'labelCoffeeOut' : 'labelYield');
  toggleYieldUnit(press);
  toggleContainers();
}
