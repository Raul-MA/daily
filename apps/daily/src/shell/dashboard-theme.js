import { element } from './elements.js';
import { shellText } from '../../../../packages/i18n/src/shell.js';

const key = 'daily:dashboard-theme';
const themes = ['system', 'light', 'dark'];
let selectedTheme;
const palettes = {
    light: { background: '#cfd4e3', color: '#282b38', muted: '#535b6b', surface: '#e3e6ef', line: '#aab3c8', link: '#5034ad', wash: '#d8dce9', accent: '#d75663', font: 'Arial, Helvetica, sans-serif' },
    dark: { background: '#171b29', color: '#edf0fa', muted: '#b1bbd3', surface: '#22283a', line: '#505c78', link: '#c3b2ff', wash: '#2c344c', accent: '#ee8993', font: 'Arial, Helvetica, sans-serif' },
};

function preference() {
    if (selectedTheme) return selectedTheme;
    try {
        const value = localStorage.getItem(key);
        return themes.includes(value) ? value : 'system';
    } catch { return 'system'; }
}

export function dashboardPalette(dark) {
    const selected = preference();
    const system = dark ? 'dark' : 'light';
    const theme = selected === 'system' ? system : selected;
    return { theme, tokens: palettes[theme] };
}

export function dashboardTheme(language) {
    const copy = shellText(language);
    const group = element('div', 'settings-language dashboard-theme-control');
    const label = element('label', 'dashboard-theme-label', copy.dashboardTheme);
    const select = element('select', 'dashboard-theme-select');
    select.id = 'dashboard-theme';
    select.dataset.focus = 'dashboard-theme';
    label.htmlFor = select.id;
    for (const theme of themes) {
        const option = element('option', '', copy[`theme${theme}`]);
        option.value = theme;
        select.append(option);
    }
    select.value = preference();
    const status = element('span', 'dashboard-theme-status');
    status.setAttribute('role', 'status');
    select.addEventListener('change', () => {
        status.textContent = '';
        selectedTheme = select.value;
        try { localStorage.setItem(key, select.value); }
        catch { status.textContent = copy.themeSaveError; }
        document.dispatchEvent(new Event('daily:dashboard-theme'));
    });
    group.append(label, select, status);
    return group;
}
