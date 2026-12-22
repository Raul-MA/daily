import test from 'node:test';
import assert from 'node:assert/strict';
import { equipmentFixture } from './equipment-fixture.mjs';
import { createEntry, updateEntry, getEntry } from '../src/backend/features/entries.js';

function payload(equipment) {
  return { meta: { beanPresetId: 'bean-house' }, grind: { doseG: 18 }, brew: { yieldValue: 36, yieldUnit: 'g' }, equipment };
}

test('legacy equipment defaults project without writes and preserve original record values', async t => {
  const { service, values } = await equipmentFixture(t);
  const before = [...values];
  const data = service.read();
  assert.equal(data.entries[0].equipment.machine.itemName, 'Gaggia Classic');
  assert.equal(data.entries[0].equipment.grinder.itemName, 'DF54');
  assert.equal(data.entries[0].equipment.portafilter.itemName, 'Regular Gaggia');
  assert.ok(data.equipmentCatalog.items.some(item => item.name === 'Bottomless portafilter' && item.categoryId === 'portafilter'));
  assert.equal(data.entries[0].equipment.basket.itemName, 'Gaggia Classic basket');
  assert.equal(data.entries[0].equipment.tamper.itemName, 'Gaggia tamper');
  assert.equal(data.entries[0].equipment.distributor, null);
  assert.equal(data.entries[0].prep.distributorUsed, false);
  assert.equal(data.entries[0].updatedAt, '2026-01-02T00:00:00.000Z');
  assert.deepEqual([...values], before);
});

test('catalog supports user categories items and defaults without changing earlier coffees', async t => {
  const { api, service } = await equipmentFixture(t);
  const category = api.addEquipmentCategory('Scale / Báscula');
  const item = api.addEquipmentItem(category.id, 'My scale');
  api.updateEquipmentCategory(category.id, { defaultItemId: item.id });
  const saved = createEntry(payload());
  assert.equal(saved.equipment[category.id].itemName, 'My scale');
  assert.equal(service.read().entries[0].equipment[category.id], undefined);
  assert.equal(api.getEquipmentCatalog().categories.find(value => value.id === category.id).defaultItemId, item.id);
});

test('changing a default fills legacy entries from the frozen old setup only once', async t => {
  const { api, state } = await equipmentFixture(t);
  const item = api.addEquipmentItem('portafilter', 'Bottomless');
  api.updateEquipmentCategory('portafilter', { defaultItemId: item.id });
  const old = getEntry('entry-alpha');
  assert.equal(old.equipment.portafilter.itemName, 'Regular Gaggia');
  assert.equal(state.read().value.modules.coffee.data.entries[0].equipment.portafilter.itemName, 'Regular Gaggia');
  assert.equal(createEntry(payload()).equipment.portafilter.itemName, 'Bottomless');
  assert.equal(getEntry(old.id).equipment.portafilter.itemName, 'Regular Gaggia');
});

test('per-coffee overrides and explicit none do not change defaults or refill later', async t => {
  const { api } = await equipmentFixture(t);
  const before = api.getEquipmentCatalog().categories.find(value => value.id === 'tamper').defaultItemId;
  const item = api.addEquipmentItem('tamper', 'New tamper');
  const saved = createEntry(payload({ tamper: item.id, portafilter: null }));
  assert.equal(saved.equipment.tamper.itemName, 'New tamper');
  assert.equal(saved.equipment.portafilter, null);
  const changed = updateEntry(saved.id, { taste: { overallScore: 8 } });
  assert.equal(changed.equipment.portafilter, null);
  assert.equal(changed.equipment.tamper.itemName, 'New tamper');
  assert.equal(api.getEquipmentCatalog().categories.find(value => value.id === 'tamper').defaultItemId, before);
});

test('renaming and archiving equipment preserves saved snapshots and clears archived defaults', async t => {
  const { api } = await equipmentFixture(t);
  const saved = createEntry(payload());
  const id = saved.equipment.tamper.itemId;
  api.updateEquipmentItem(id, { name: 'Original tamper renamed', archived: true });
  assert.equal(getEntry(saved.id).equipment.tamper.itemName, 'Gaggia tamper');
  assert.equal(api.getEquipmentCatalog().categories.find(value => value.id === 'tamper').defaultItemId, null);
  assert.equal(createEntry(payload()).equipment.tamper, null);
});

test('equipment catalog rejects unknown categories duplicate names and invalid defaults atomically', async t => {
  const { api, values } = await equipmentFixture(t);
  const before = [...values];
  assert.throws(() => api.addEquipmentItem('missing', 'New'), /category/i);
  assert.throws(() => api.addEquipmentCategory('  grinder '), /already|duplicate/i);
  assert.throws(() => api.updateEquipmentCategory('tamper', { defaultItemId: 'missing' }), /equipment|item|default/i);
  assert.deepEqual([...values], before);
});

test('equipment quota failures retain catalog historical values and emit no success', async t => {
  const { api, values, storage, state } = await equipmentFixture(t);
  const before = [...values];
  let events = 0;
  state.subscribe(() => events++);
  storage.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.throws(() => api.addEquipmentItem('tamper', 'Unsaved'), /QuotaExceeded/);
  assert.equal(events, 0);
  assert.deepEqual([...values], before);
});

test('equipment exports and replace imports preserve custom defaults archived items and snapshots', async t => {
  const { api, service } = await equipmentFixture(t);
  const item = api.addEquipmentItem('tamper', 'Travel');
  const saved = createEntry(payload({ tamper: item.id }));
  api.updateEquipmentItem(item.id, { archived: true });
  const before = service.read();
  const preview = service.previewImport(JSON.stringify(before), 'replace');
  service.applyImport(preview);
  assert.deepEqual(service.read().equipmentCatalog, before.equipmentCatalog);
  assert.equal(getEntry(saved.id).equipment.tamper.itemName, 'Travel');
});

test('legacy merge imports retain the editable catalog and current default without rewriting old defaults', async t => {
  const { api, service } = await equipmentFixture(t);
  const item = api.addEquipmentItem('tamper', 'Preferred');
  api.updateEquipmentCategory('tamper', { defaultItemId: item.id });
  const incoming = structuredClone(service.read());
  delete incoming.equipmentCatalog;
  incoming.entries = incoming.entries.map(value => { const result = { ...value }; delete result.equipment; return result; });
  service.applyImport(service.previewImport(JSON.stringify(incoming), 'merge'));
  assert.equal(api.getEquipmentCatalog().categories.find(value => value.id === 'tamper').defaultItemId, item.id);
  assert.equal(getEntry('entry-alpha').equipment.tamper.itemName, 'Gaggia tamper');
});

test('malformed or dangling equipment snapshots and future catalog versions fail without replacement', async t => {
  const { api, service, values } = await equipmentFixture(t);
  api.getEquipmentCatalog();
  const good = service.read();
  for (const transform of [
    value => { value.equipmentCatalog.version = 99; },
    value => { value.equipmentCatalog.items[0].categoryId = 'missing'; },
    value => { value.entries[0].equipment.tamper.itemId = 'missing'; },
    value => { value.equipmentCatalog.categories[0].defaultItemId = 'missing'; },
  ]) {
    const before = [...values];
    const invalid = structuredClone(good);
    transform(invalid);
    assert.throws(() => service.previewImport(JSON.stringify(invalid), 'replace'));
    assert.deepEqual([...values], before);
  }
});

test('equipment prep selectors and explicit legacy usage flags stay consistent on create and edit', async t => {
  await equipmentFixture(t);
  const none = createEntry(payload({ wdt: null }));
  assert.equal(none.prep.wdtUsed, false);
  const explicit = createEntry({ ...payload(), prep: { wdtUsed: false } });
  assert.equal(explicit.equipment.wdt, null);
  const enabled = updateEntry(explicit.id, { prep: { wdtUsed: true } });
  assert.equal(enabled.equipment.wdt.itemName, 'WDT');
  const disabled = updateEntry(explicit.id, { equipment: { wdt: null } });
  assert.equal(disabled.prep.wdtUsed, false);
});

test('partial equipment edits preserve other overrides and do not assign later categories to old coffees', async t => {
  const { api } = await equipmentFixture(t);
  const bottomless = api.addEquipmentItem('portafilter', 'Bottomless');
  const saved = createEntry(payload({ portafilter: bottomless.id }));
  const category = api.addEquipmentCategory('Scale');
  const scale = api.addEquipmentItem(category.id, 'Later scale');
  api.updateEquipmentCategory(category.id, { defaultItemId: scale.id });
  const changed = updateEntry(saved.id, { equipment: { tamper: null } });
  assert.equal(changed.equipment.portafilter.itemId, bottomless.id);
  assert.equal(changed.equipment[category.id], undefined);
  assert.equal(changed.equipment.tamper, null);
});

test('french press coffees keep only grinder and press snapshots while espresso never receives the press category', async t => {
  const { api, service } = await equipmentFixture(t);
  const press = api.addEquipmentItem('frenchPress', 'Bodum 1L');
  const grinder = api.addEquipmentItem('grinder', 'Hand grinder');
  const brewed = createEntry({
    meta: { beanPresetId: 'bean-house' }, grind: { doseG: 30, grindSetting: 24 },
    brew: { drinkType: 'french_press', waterMl: 500, steepSeconds: 240, yieldValue: 430, yieldUnit: 'g', shotTimeSeconds: 25 },
    equipment: { grinder: grinder.id, frenchPress: press.id, portafilter: 'equipment-portafilter-original' },
  });
  assert.deepEqual(Object.keys(brewed.equipment).sort(), ['frenchPress', 'grinder']);
  assert.equal(brewed.equipment.frenchPress.itemName, 'Bodum 1L');
  assert.equal(brewed.brew.steepSeconds, 240);
  assert.equal(brewed.brew.waterMl, 500);
  assert.equal(brewed.brew.yieldUnit, 'ml');
  assert.equal(brewed.brew.shotTimeSeconds, null);
  const espresso = createEntry(payload());
  assert.equal(Object.hasOwn(espresso.equipment, 'frenchPress'), false);
  assert.equal(Object.hasOwn(espresso.brew, 'steepSeconds'), false);
  assert.equal(service.read().entries.find(entry => entry.id === brewed.id).equipment.portafilter, undefined);
  const converted = updateEntry(espresso.id, { brew: { drinkType: 'french_press', steepSeconds: 180 }, equipment: { frenchPress: press.id } });
  assert.deepEqual(Object.keys(converted.equipment).sort(), ['frenchPress', 'grinder']);
});
