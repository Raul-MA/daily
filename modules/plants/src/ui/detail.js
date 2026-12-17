import { getPlant, deletePlant, archivePlant, restorePlant } from '../store/store.js';
import { plantTemplates } from '../plants/localized.js';
import { href } from '../../../../packages/platform/src/router.js';
import { el, button, anchor, confirm, field, save } from './elements.js';
import { careCard } from './care-card.js';
import { observation } from './observation.js';
import { history } from './history.js';
import { careTypes } from './list.js';

function guide(plant, copy, language) {
  const template = plantTemplates(language).find(item => item.id === plant.templateId || item.species === plant.species);
  const section = el('details', 'care-guide');
  if (!template?.guide) return null;
  section.append(el('summary', '', copy.guide));
  const fields = [['water', 'waterGuide'], ['soil', 'soilGuide'], ['fertilizer', 'fertGuide'], ['light', 'light'], ['humidity', 'humidity']];
  for (const [field, label] of fields) {
    if (template.guide[field]) section.append(el('h3', '', copy[label]), el('p', '', template.guide[field]));
  }
  section.append(el('h3', '', copy.alerts));
  const list = el('ul');
  for (const alert of template.guide.alerts || []) list.append(el('li', '', alert));
  section.append(list);
  return section;
}

export function plantDetail(context) {
  const plant = getPlant(context.route.id);
  if (!plant) {
    const missing = el('p', '', context.copy.missing);
    const id = el('code', 'route-id', context.route.id);
    id.dataset.routeId = '';
    missing.append(id);
    return missing;
  }
  const view = el('div', 'detail-view plant-detail-content');
  view.append(metadata(plant));
  const actions = el('div', 'detail-actions');
  actions.append(anchor(context.copy.edit, href({ page: 'plantEdit', id: plant.id }, context.base)));
  if (plant.archivedAt) {
    actions.append(button(context.copy.restore, () => confirm(context, { title: context.copy.confirmRestore, message: context.copy.restoreMessage, affirm: context.copy.confirmRestoreAction }, () => {
      restorePlant(plant.id);
      context.render();
    })));
  } else {
    actions.append(button(context.copy.archive, () => archiveDialog(context, plant)));
  }
  actions.append(button(context.copy.remove, () => confirm(context, { title: context.copy.deleteQuestion, message: context.copy.deleteMessage, affirm: context.copy.confirmDelete }, () => {
    deletePlant(plant.id);
    location.assign(href({ page: 'plants' }, context.base));
  })));
  view.append(actions, el('div', 'divider'));
  if (plant.archivedAt) {
    const archived = el('div', 'plant-archived-notice');
    archived.append(el('strong', '', context.copy.archived), el('p', '', `${context.copy.archivedOn}: ${new Date(plant.archivedAt).toLocaleDateString(context.language)}`));
    if (plant.archiveReason) archived.append(el('p', '', plant.archiveReason));
    view.append(archived, el('div', 'divider'));
  } else {
    const cards = el('div', 'care-actions');
    for (const type of careTypes) cards.append(careCard(context, plant, type));
    view.append(cards, el('div', 'divider'));
  }
  const careGuide = guide(plant, context.copy, context.language);
  if (careGuide) view.append(careGuide, el('div', 'divider'));
  if (!plant.archivedAt) view.append(observation(context), el('div', 'divider'));
  view.append(history(context));
  return view;
}

function archiveDialog(context, plant) {
  const dialog = el('dialog', 'plant-dialog');
  dialog.setAttribute('aria-label', context.copy.confirmArchive);
  const form = el('form');
  form.append(el('h2', '', context.copy.confirmArchive), el('p', '', context.copy.archiveMessage), field('reason', context.copy.archiveReason, '', 'textarea'));
  form.append(button(context.copy.cancel, () => dialog.close()), button(context.copy.confirmArchiveAction, () => {
    if (save(context, form, () => {
      const reason = new FormData(form).get('reason');
      archivePlant(plant.id, reason);
      context.render();
    })) dialog.close();
  }, 'btn btn-danger'));
  form.addEventListener('submit', event => event.preventDefault());
  dialog.append(form);
  dialog.onclose = () => dialog.remove();
  context.host.append(dialog);
  dialog.showModal();
  form.querySelector('textarea').focus();
}

function metadata(plant) {
  const section = el('div');
  const species = plant.commonName || plant.species;
  if (species) section.append(el('p', 'detail-species', species));
  if (plant.location) section.append(el('p', 'detail-location', plant.location));
  if (plant.difficulty) section.append(el('p', 'detail-stars', '★'.repeat(plant.difficulty)));
  if (plant.notes) section.append(el('p', 'detail-notes', plant.notes));
  return section;
}
