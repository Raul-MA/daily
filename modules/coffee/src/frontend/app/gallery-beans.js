import { coffee } from './context.js';
import { tr } from './copy.js';
import { createBeanPreset } from '../../backend/features/beans.js';
import { beanLabel } from './form.js';
import { escapeHtml } from '../components/components.js';
import { attempt, showToastKey } from './notifications.js';

function beanFields() {
  return `<div class="gallery-quick-beans" id="gallery-quick-beans" hidden>
    <h3>${escapeHtml(tr('galleryAddBeans'))}</h3>
    <div class="gallery-fields"><label>${escapeHtml(tr('placeholderBrand'))}<input id="quick-bean-brand" name="quickBeanBrand" autocomplete="off"></label>
    <label>${escapeHtml(tr('placeholderBlend'))}<input id="quick-bean-blend" name="quickBeanBlend" autocomplete="off"></label>
    <label>${escapeHtml(tr('placeholderRoastOrigin'))}<input id="quick-bean-origin" name="quickBeanOrigin"></label>
    <label class="gallery-check"><input type="checkbox" id="quick-bean-decaf" name="quickBeanDecaf">${escapeHtml(tr('labelDecaf'))}</label></div>
    <div class="action-row"><button type="button" id="quick-bean-cancel">${escapeHtml(tr('buttonCancel'))}</button>
    <button type="button" class="primary" id="quick-bean-save">${escapeHtml(tr('gallerySaveBeans'))}</button></div></div>`;
}

export function wireQuickBeans() {
  const picker = coffee.host.querySelector('.bean-picker');
  picker.closest('.field-row').insertAdjacentHTML('afterend', beanFields());
  const button = coffee.host.querySelector('#manage-beans');
  const panel = coffee.host.querySelector('#gallery-quick-beans');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', panel.id);
  panel.hidden = !coffee.ui.quickBeansOpen;
  button.setAttribute('aria-expanded', String(!panel.hidden));
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    coffee.ui.quickBeansOpen = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panel.querySelector('input').focus();
  });
  coffee.host.querySelector('#quick-bean-cancel').addEventListener('click', close);
  coffee.host.querySelector('#quick-bean-save').addEventListener('click', () => attempt(save));
  panel.addEventListener('keydown', beanKeys);
}

function beanKeys(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
  if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
    event.preventDefault();
    attempt(save);
  }
}

function close() {
  coffee.ui.quickBeansOpen = false;
  coffee.host.querySelector('#gallery-quick-beans').hidden = true;
  const button = coffee.host.querySelector('#manage-beans');
  button.setAttribute('aria-expanded', 'false');
  button.focus();
}

function save() {
  const value = id => coffee.host.querySelector(`#quick-bean-${id}`).value;
  const bean = createBeanPreset({ brand: value('brand'), blend: value('blend'), roastOrigin: value('origin'), decaf: coffee.host.querySelector('#quick-bean-decaf').checked });
  const option = document.createElement('option');
  option.value = beanLabel(bean);
  coffee.host.querySelector('#bean-options').append(option);
  coffee.host.querySelector('#beanSearch').value = option.value;
  coffee.host.querySelector('#beanPresetId').value = bean.id;
  coffee.host.querySelector('#beanSearch').dispatchEvent(new Event('input', { bubbles: true }));
  close();
  coffee.host.querySelector('#beanSearch').focus();
  showToastKey('toastBeanSaved');
}
