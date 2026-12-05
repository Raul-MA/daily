import { getEquipmentCatalog } from '../../backend/features/equipment.js';
import { coffee } from './context.js';
import { tr } from './copy.js';
import { equipmentCategoryLabel } from './equipment-copy.js';
import { escapeHtml, section, selectInput } from '../components/components.js';

export function settingsEquipment() {
  const catalog = getEquipmentCatalog();
  const active = catalog.categories.filter(category => !category.archived);
  return section(tr('eqTitle'), `<div class="equipment-manager"><p class="quiet">${escapeHtml(tr('eqSettingsHint'))}</p>
    <form id="equipment-defaults" class="equipment-defaults"><div class="equipment-fields">${active.map(category => defaultField(category, catalog)).join('')}</div>
      <button class="primary" type="submit">${escapeHtml(tr('eqSaveDefaults'))}</button></form>
    <form id="equipment-category-form" class="equipment-add"><label>${escapeHtml(tr('eqNewCategory'))}<input id="equipment-category-name" name="categoryName" maxlength="160"></label><button type="submit">${escapeHtml(tr('eqAddCategory'))}</button></form>
    <form id="equipment-item-form" class="equipment-add"><label>${escapeHtml(tr('eqCategory'))}${selectInput({ id: 'equipment-item-category', value: coffee.ui.equipmentCategory ?? active[0]?.id, options: active.map(category => ({ value: category.id, label: equipmentCategoryLabel(category) })) })}</label>
      <label>${escapeHtml(tr('eqName'))}<input id="equipment-item-name" name="equipmentName" maxlength="160"></label><button type="submit" ${active.length ? '' : 'disabled'}>${escapeHtml(tr('eqAddItem'))}</button></form>
    <details class="equipment-inventory"><summary>${escapeHtml(tr('eqNames'))}</summary>${catalog.categories.map(category => categoryEditor(category, catalog)).join('')}</details></div>`);
}

function defaultField(category, catalog) {
  const options = [{ value: '', label: tr('eqNone') }, ...catalog.items.filter(item => item.categoryId === category.id && !item.archived).map(item => ({ value: item.id, label: item.name }))];
  const label = tr('eqDefault', { category: equipmentCategoryLabel(category) });
  return `<label>${escapeHtml(label)}${selectInput({ id: `default-${category.id}`, value: category.defaultItemId ?? '', options }).replace('<select ', `<select data-equipment-default="${category.id}" `)}</label>`;
}

function categoryEditor(category, catalog) {
  return `<div class="equipment-category-editor"><form id="equipment-category-${category.id}" class="equipment-editor" data-equipment-category="${category.id}">
    <label>${escapeHtml(tr('eqRename', { name: equipmentCategoryLabel(category) }))}<input name="name" value="${escapeHtml(category.name)}" maxlength="160"></label>
    <button type="submit">${escapeHtml(tr('eqSaveName'))}</button><button type="button" data-equipment-category-archive="${category.id}">${escapeHtml(tr(category.archived ? 'eqRestore' : 'eqArchive'))}</button></form>
    ${catalog.items.filter(item => item.categoryId === category.id).map(itemEditor).join('')}</div>`;
}

function itemEditor(item) {
  return `<form id="equipment-item-${item.id}" class="equipment-editor" data-equipment-item="${item.id}">
    <label>${escapeHtml(tr('eqRename', { name: item.name }))}<input name="name" value="${escapeHtml(item.name)}" maxlength="160"></label>
    <button type="submit">${escapeHtml(tr('eqSaveName'))}</button><button type="button" data-equipment-archive="${item.id}">${escapeHtml(tr(item.archived ? 'eqRestore' : 'eqArchive'))}</button></form>`;
}
