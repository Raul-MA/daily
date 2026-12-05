import { createDailyState } from '../../../packages/data/src/daily-state.js';
import { initialDailyDocument } from '../../../packages/data/src/daily-document.js';
import { connectCoffee } from '../src/service.js';
import { createEmptyData } from '../src/backend/core/schema.js';
import { entryFixture } from '../e2e/entry-fixture.js';
import { loadModule } from '../../../tests/support/load-module.mjs';

export async function equipmentFixture(t) {
  const root = initialDailyDocument('en');
  const data = createEmptyData();
  data.settings.tools = { wdt: true, distributor: true, puckScreen: true };
  data.settings.toolsConfigured = true;
  data.beanPresets = [{ id: 'bean-house', brand: 'House', blend: 'Test', decaf: false }];
  data.entries = [structuredClone(entryFixture)];
  root.modules.coffee = { version: 1, data };
  const values = new Map([['daily:v1', JSON.stringify(root)]]);
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const state = createDailyState(storage);
  const service = connectCoffee(state);
  t.after(service.stop);
  const api = await loadModule('coffee', 'backend/features/equipment.js');
  return { api, values, storage, state, service };
}
