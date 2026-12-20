import { listen } from './events.js';
import { testIds } from './testIds.js';
import { gameUI } from './context.js';
import { render } from './render.js';

export function bindStats() {
  listen('[data-testid="open-comparison"]', 'click', () => {
    gameUI.ui.comparisonOpen = true;
    render();
  });
  listen('[data-testid="comparison-back"]', 'click', () => {
    gameUI.ui.comparisonOpen = false;
    render();
  });
  listen('[data-testid="comparison-game"]', 'change', event => {
    gameUI.ui.comparisonGame = event.target.value;
    gameUI.ui.wingspanReportPlayer = '';
    render();
    gameUI.app.querySelector('[data-testid="comparison-game"]')?.focus();
  });
  gameUI.app.querySelectorAll('[data-testid="comparison-player"]').forEach(input => {
    input.addEventListener('change', event => {
      if (event.target.checked) gameUI.ui.comparisonPlayers.add(event.target.value);
      else gameUI.ui.comparisonPlayers.delete(event.target.value);
      const id = event.target.value;
      render();
      [...gameUI.app.querySelectorAll('[data-testid="comparison-player"]')].find(player => player.value === id)?.focus();
    });
  });
  listen('.comparison-details', 'toggle', event => {
    gameUI.ui.comparisonDetailsOpen = event.target.open;
  });
  listen('[data-testid="wingspan-report-game-filter"]', 'change', event => {
    gameUI.ui.wingspanReportGame = event.target.value;
    gameUI.ui.wingspanReportPlayer = '';
    render();
  });
  listen('[data-testid="wingspan-report-player-filter"]', 'change', event => {
    gameUI.ui.wingspanReportPlayer = event.target.value;
    render();
  });
  listen(`[data-testid="${testIds.headToHeadA}"]`, "change", (event) => {
    gameUI.ui.headToHeadA = event.target.value;
    render();
  });
  listen(`[data-testid="${testIds.headToHeadB}"]`, "change", (event) => {
    gameUI.ui.headToHeadB = event.target.value;
    render();
  });
}
