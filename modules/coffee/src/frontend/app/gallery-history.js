import { coffee } from './context.js';
import { tr, currentLanguage } from './copy.js';
import { escapeHtml } from '../components/components.js';
import { isGallery } from './gallery-layout.js';
import { getBeanPresets } from '../../backend/features/beans.js';
import { compactMetric, refreshHistory } from './history.js';
import { formatDrinkType } from './composition.js';
import { formatGramValue, formatValueWithUnit, formatSecondsValue } from './format.js';
import { testIds } from './testIds.js';

export function enhanceHistory() {
  if (!isGallery()) return;
  const toolbar = coffee.host.querySelector('.history-toolbar');
  toolbar.insertAdjacentHTML('beforebegin', `<div class="gallery-search"><label for="history-search">${escapeHtml(tr('gallerySearch'))}</label>
    <input id="history-search" name="search" type="search" form="filters" autocomplete="off" placeholder="${escapeHtml(tr('gallerySearch'))}"></div>`);
  toolbar.insertAdjacentHTML('afterend', `<div class="gallery-history-count"><span id="history-count" role="status"></span><button type="button" id="history-clear">${escapeHtml(tr('galleryClear'))}</button></div>`);
  const form = coffee.host.querySelector('#filters');
  const labels = ['labelBean', 'labelDrink', 'galleryMinimumScore', 'galleryFrom', 'galleryUntil', 'buttonFilters'];
  [...form.children].forEach((control, index) => {
    const label = document.createElement('label');
    label.textContent = tr(labels[index]);
    control.before(label);
    label.append(control);
  });
  const sort = coffee.host.querySelector('#sortBy');
  sort.setAttribute('aria-label', tr('gallerySort'));
  toolbar.append(sort);
  form.querySelector('label:last-child').remove();
  sort.setAttribute('form', 'filters');
  const state = coffee.galleryHistory ?? {};
  for (const control of form.elements) if (Object.hasOwn(state, control.name)) control.value = state[control.name];
  coffee.host.querySelector('#history-search').value = state.search ?? '';
  sort.value = state.sortBy ?? 'dateDesc';
  coffee.host.querySelector('#history-search').addEventListener('input', refreshHistory);
  sort.addEventListener('change', refreshHistory);
  coffee.host.querySelector('#history-clear').addEventListener('click', () => {
    form.reset();
    refreshHistory();
    coffee.host.querySelector('#history-search').focus();
  });
}

function searchable(value) { return String(value).normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase(currentLanguage()); }

export function searchHistory(entries, data) {
  if (!isGallery()) return entries;
  coffee.galleryHistory = Object.fromEntries(data);
  const query = searchable(data.get('search') ?? '').trim();
  const beans = new Map(getBeanPresets().map(bean => [bean.id, bean]));
  return entries.filter(entry => {
    const bean = beans.get(entry.meta.beanPresetId);
    return searchable([bean?.brand, bean?.blend, entry.taste.tastingNotes, entry.taste.freeNotes, formatDrinkType(entry.brew.drinkType)].join(' ')).includes(query);
  });
}

export function galleryEntryRow(entry, bean) {
  const time = new Intl.DateTimeFormat(currentLanguage(), { hour: '2-digit', minute: '2-digit' }).format(new Date(entry.meta.brewedAt));
  const score = entry.taste.overallScore === null ? tr('galleryUnrated') : `${entry.taste.overallScore}/10`;
  return `<button class="entry-row gallery-entry-row" type="button" data-entry="${escapeHtml(entry.id)}" data-testid="${testIds.entryRow}">
    <span class="gallery-entry-name"><strong>${escapeHtml(bean ? `${bean.brand} / ${bean.blend}` : tr('fallbackMissingBean'))}</strong><em>${escapeHtml(formatDrinkType(entry.brew.drinkType))} · ${escapeHtml(time)}</em></span>
    <span class="gallery-entry-score">${escapeHtml(score)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></span>
    <span class="gallery-entry-metrics">${compactMetric(tr('labelDose'), formatGramValue(entry.grind.doseG))}${compactMetric(tr('labelYield'), formatValueWithUnit(entry.brew.yieldValue, entry.brew.yieldUnit))}${compactMetric(tr('labelTime'), formatSecondsValue(entry.brew.shotTimeSeconds))}</span></button>`;
}

export function historyRows(entries, beanMap, row) {
  let previous;
  const group = ['dateDesc', 'dateAsc'].includes(coffee.host.querySelector('#sortBy').value);
  const date = new Intl.DateTimeFormat(currentLanguage(), { year: 'numeric', month: 'long', day: 'numeric' });
  return entries.map(entry => {
    const day = date.format(new Date(entry.meta.brewedAt));
    const heading = group && day !== previous ? `<h2 class="gallery-date">${escapeHtml(day)}</h2>` : '';
    previous = day;
    return heading + row(entry, beanMap.get(entry.meta.beanPresetId));
  }).join('');
}
