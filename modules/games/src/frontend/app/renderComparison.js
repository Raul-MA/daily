import { buildComparison } from '../../backend/features/comparison.js';
import { buildWingspanStats } from '../../scoring/wingspan/statistics.js';
import { categories, isWingspan } from '../../scoring/wingspan/categories.js';
import { renderWingspanReports } from '../../scoring/wingspan/reports-view.js';
import { escapeHtml, option } from '../components/components.js';
import { copy, currentLanguage } from './copy.js';
import { gameUI } from './context.js';

export function renderComparison(data) {
  const ui = gameUI.ui;
  const gameId = data.games.some(game => game.id === ui.comparisonGame) ? ui.comparisonGame : '';
  const ids = data.players.filter(player => ui.comparisonPlayers.has(player.id)).map(player => player.id);
  const report = buildComparison(data, gameId, ids);
  const matched = { ...data, sessions: report.sessions, players: data.players.filter(player => ids.includes(player.id)) };
  return `<section data-testid="comparison-view">
    <header class="view-header"><h1>${copy('Head to head')}</h1></header>
    <section class="ledger-block comparison-controls">
      <button type="button" data-testid="comparison-back">${copy('Back to statistics')}</button>
      <label>${copy('Game')}<select data-testid="comparison-game">
        ${option('', copy('Choose a game'), gameId)}${data.games.map(game => option(game.id, game.name, gameId)).join('')}
      </select></label>
      <fieldset><legend>${copy('Players')}</legend><div class="comparison-players">
        ${data.players.map(player => `<label class="check-row"><input type="checkbox" data-testid="comparison-player" value="${escapeHtml(player.id)}" ${ids.includes(player.id) ? 'checked' : ''}><span>${escapeHtml(player.name)}</span></label>`).join('')}
      </div></fieldset>
      <p class="subtle">${copy('Completed competitive games with all selected players, including games with other players.')}</p>
    </section>
    ${renderResults(matched, report, gameId, ids)}
  </section>`;
}

function renderResults(data, report, gameId, ids) {
  if (!gameId || ids.length < 2) return `<p class="empty comparison-empty" data-testid="comparison-empty">${copy('Choose a game and at least two players to compare.')}</p>`;
  if (!report.sessions.length) return `<p class="empty comparison-empty" data-testid="comparison-empty">${copy('No completed competitive games include all selected players.')}</p>`;
  const rows = [
    ['Played', () => report.sessions.length], ['Wins', player => player.wins],
    ['Losses', player => player.losses], ['Ties', player => player.ties],
    ['Win rate (%)', player => player.wins / report.sessions.length * 100],
    ['Scored games', player => player.scored],
    ['Highest score', player => player.high], ['Lowest score', player => player.low],
    ['Average score', player => player.average]
  ];
  return `<section class="ledger-block comparison-results">
    <h2>${copy('Shared games')}: ${report.sessions.length}</h2>
    <p class="subtle">${copy('Wins, losses and ties reflect the result against everyone in each game.')}</p>
    ${table(report.players, rows)}
    ${renderCategories(data, report, gameId)}
  </section>`;
}

function table(players, rows) {
  const number = new Intl.NumberFormat(currentLanguage(), { maximumFractionDigits: 1 });
  return `<p class="comparison-scroll-hint subtle">${copy('Scroll sideways to see every player.')}</p>
  <div class="comparison-scroll" tabindex="0" role="region" aria-label="${copy('Comparison table')}">
    <table class="comparison-table"><thead><tr><th scope="col">${copy('Statistic')}</th>${players.map(player => `<th scope="col">${escapeHtml(player.name)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, value]) => `<tr><th scope="row">${copy(label)}</th>${players.map(player => {
      const result = value(player);
      return `<td>${result == null ? '—' : number.format(result)}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table>
  </div>`;
}

function renderCategories(data, report, gameId) {
  if (!report.sessions.some(isWingspan) && !data.games.some(game => game.id === gameId && isWingspan(game))) return '';
  const stats = buildWingspanStats(data, { gameId });
  const byPlayer = new Map(stats.players.map(player => [player.playerId, player]));
  const rows = categories.map(category => [category.label, player => byPlayer.get(player.playerId)?.categories[category.id].average]);
  return `<section data-testid="comparison-wingspan">
    <h2>${copy('Wingspan category averages')}</h2>
    <p class="subtle">${copy('Scored games: {count}', { count: stats.recordedSessions })} · ${copy('Older games without category data: {count}', { count: stats.uncategorizedSessions })}</p>
    <p class="subtle">${copy('Averages compare points per completed game. Bird points are not bird counts.')}</p>
    ${table(report.players, rows)}
    <details class="comparison-details" ${gameUI.ui.comparisonDetailsOpen ? 'open' : ''}><summary>${copy('Detailed category reports')}</summary>
      ${renderWingspanReports(data, { filters: { gameId, fixedGame: true, playerId: gameUI.ui.wingspanReportPlayer || '', playerIds: report.players.map(player => player.playerId) }, language: currentLanguage() })}
    </details>
  </section>`;
}
