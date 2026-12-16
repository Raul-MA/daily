import { isWingspan } from '../../scoring/wingspan/index.js';
import { copy } from './copy.js';
import { getActiveSession } from '../../backend/features/sessions.js';
import { testIds } from './testIds.js';
import { escapeHtml } from '../components/components.js';
import { scoringLabels, scoringModeChoice } from '../../backend/features/games.js';
import { t } from '../../backend/core/i18n.js';
import { renderSessionTiming } from './renderSessionTiming.js';
import { renderSessionBody } from './renderSessionBody.js';

export function renderActiveSession(data) {
  const session = getActiveSession(data);
  if (!session) {
    return `
      <section class="view-header">
        <p>${copy("Session")}</p>
        <h1>${copy("No active session")}</h1>
      </section>
      <button class="primary" type="button" data-action="go-play">${copy("Start a game")}</button>
    `;
  }
  const paused = session.status === 'paused';
  return `
    <section class="session-view ${isWingspan(session) ? 'wingspan-session' : ''}" data-testid="${testIds.activeSession}">
      <header class="session-top">
        <div>
          <p>${sessionHeading(session)}</p>
          <h1>${escapeHtml(session.gameNameSnapshot)}</h1>
        </div>
        <div class="session-actions">
          <button type="button" data-action="toggle-pause">${paused ? copy("Resume") : copy("Pause")}</button>
          ${paused ? '' : `<button class="primary" data-testid="${testIds.finishSession}" type="button">${escapeHtml(t(data.settings.language, "finish"))}</button>`}
        </div>
      </header>
      ${isWingspan(session) ? renderSessionBody(session, paused) + renderSessionTiming(session) : renderSessionTiming(session) + renderSessionBody(session, paused)}
    </section>
  `;
}

function sessionHeading(session) {
  if (session.status === 'paused') return copy("Paused");
  return escapeHtml(session.isCollaborative ? copy("Collaborative") : copy(scoringLabels[scoringModeChoice(session)]) || copy("Session"));
}
