import { getPlants } from '../store/store.js';
import { getStatus, getUrgencyScore } from '../care/care.js';
import { href } from '../../../../packages/platform/src/router.js';
import { buildThingsRemindersURL, getThingsSettings, THINGS_PROJECT_NAME } from '../integrations/things.js';
import { el, anchor, button, select } from './elements.js';

export const careTypes = ['watering', 'soil', 'fertilizer'];

export function pendingCare(plants) {
  return plants.filter(plant => !plant.archivedAt)
    .flatMap(plant => careTypes.map(type => ({ plant, type, info: getStatus(plant, type) })))
    .filter(item => item.info.status === 'overdue' || item.info.days === 0).sort((a, b) => a.info.days - b.info.days);
}

export function statusText(info, copy) {
  if (info.status === 'paused') return copy.paused;
  if (info.status === 'neutral') return copy.never;
  if (info.days === 0) return copy.today;
  if (info.days < 0) return `${copy.overdue} ${Math.abs(info.days)}d`;
  return `${info.days}d`;
}

function reminderRow(context, task, linkClass) {
  const link = anchor('', href({ page: 'plant', id: task.plant.id }, context.base), linkClass);
  link.append(el('span', 'task-row-plant', task.plant.name), el('span', `pill pill-${task.info.status} task-pill`, statusText(task.info, context.copy)));
  return link;
}

export function careGroups(context, tasks, linkClass = 'task-row') {
  const list = el('div', 'task-table');
  for (const type of careTypes) {
    const entries = tasks.filter(task => task.type === type);
    if (!entries.length) continue;
    const group = el('section', 'task-group');
    group.dataset.careGroup = type;
    group.append(el('h3', 'task-group-header', context.copy[type]));
    for (const task of entries) group.append(reminderRow(context, task, linkClass));
    list.append(group);
  }
  return list;
}

function allRemindersAction(context, plants) {
  const reminders = plants.flatMap(plant => careTypes.map(type => ({ plant, type, info: getStatus(plant, type) })))
    .filter(item => item.info.nextDue);
  const section = el('section', 'plant-things-bulk');
  const action = button(context.copy.thingsAll, () => {
    const project = getThingsSettings().project || THINGS_PROJECT_NAME;
    const url = buildThingsRemindersURL(reminders, context.copy, project);
    if (url) location.assign(url);
  });
  action.disabled = !reminders.length;
  section.append(action, el('p', '', context.copy.thingsAllHelp));
  return section;
}

export function plantList(context) {
  const view = el('div', 'plant-list-view');
  const allPlants = getPlants();
  const filter = context.ui.plantFilter || 'active';
  const activePlants = allPlants.filter(plant => !plant.archivedAt);
  const plants = allPlants.filter(plant => filter === 'archived' ? plant.archivedAt : filter === 'all' || !plant.archivedAt)
    .sort((a, b) => getUrgencyScore(b) - getUrgencyScore(a));
  const filterControl = select('plant-filter', context.copy.filterPlants, [
    ['active', context.copy.active],
    ['archived', context.copy.archivedOnly],
    ['all', context.copy.all],
  ], filter);
  filterControl.querySelector('select').onchange = event => {
    context.ui.plantFilter = event.target.value;
    context.render();
  };
  view.append(filterControl);
  if (!plants.length) {
    view.append(el('p', 'empty-state-text', filter === 'archived' ? context.copy.noArchived : context.copy.empty), anchor(context.copy.add, href({ page: 'plantNew' }, context.base), 'btn btn-primary'));
    return view;
  }
  view.append(allRemindersAction(context, activePlants), el('h2', 'task-section-title', context.copy.due));
  const tasks = pendingCare(activePlants);
  view.append(careGroups(context, tasks));
  if (!tasks.length) view.append(el('p', 'task-caught-up', context.copy.caughtUp));
  view.append(el('h2', 'dashboard-plants-title', context.copy.all));
  const grid = el('div', 'plant-cards-grid');
  for (const plant of plants) grid.append(plantCard(plant, context));
  view.append(grid);
  return view;
}

function plantCard(plant, context) {
  const card = anchor('', href({ page: 'plant', id: plant.id }, context.base), 'plant-card');
  card.append(el('span', 'plant-card-icon', '🌿'));
  const body = el('div', 'plant-card-body');
  body.append(el('h3', 'plant-card-name', plant.name), el('p', 'plant-card-species', plant.commonName || plant.species || ''), el('p', 'plant-card-location', plant.location || ''));
  const pills = el('div', 'plant-card-pills');
  if (plant.archivedAt) pills.append(el('span', 'pill pill-paused', context.copy.archived));
  for (const type of careTypes) {
    const info = getStatus(plant, type);
    pills.append(el('span', `pill pill-${info.status}`, `${context.copy[type]} · ${statusText(info, context.copy)}`));
  }
  body.append(pills);
  card.append(body);
  return card;
}
