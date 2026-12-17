import { localDateTimeToIso } from './localDateTimeToIso.js';
import { gameUI } from './context.js';
import { testIds } from './testIds.js';
import { getActiveSession } from '../../backend/features/sessions.js';
import { getState } from './state.js';
import { formatDateTimeLocal } from './formatDateTimeLocal.js';

export function readTimingInputs({ useNowForMissingEnd = false } = {}) {
  const session = getActiveSession(getState());
  const startedAt = timestampValue(testIds.sessionStartedAt, session?.startedAt);
  const completedAt = timestampValue(testIds.sessionCompletedAt, session?.completedAt) || (useNowForMissingEnd ? new Date().toISOString() : null);
  const override = fieldValue(testIds.sessionDurationOverride);
  return {
    startedAt,
    completedAt,
    durationMinutesOverride: override === "" ? null : Number(override)
  };
}

function timestampValue(id, original) {
  const value = fieldValue(id);
  return value && value === formatDateTimeLocal(original) ? original : localDateTimeToIso(value);
}

function fieldValue(id) { return gameUI.app.querySelector(`[data-testid="${id}"]`)?.value; }
