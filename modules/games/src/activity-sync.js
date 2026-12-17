import { getDurationMinutes, getElapsedMilliseconds } from './backend/features/sessions.js';
import { validateActivities } from '../../../packages/platform/src/activity-types.js';

export function gameActivityFor(session, now) {
  const startedAt = Date.parse(session.startedAt);
  const completed = session.status === 'completed';
  const paused = session.status === 'paused';
  const resumedAt = sessionResumeTime(session, startedAt);
  const elapsedMs = activityElapsed(session, { completed, paused, resumedAt });
  return {
    id: `game:${session.id}`, kind: 'game', reference: session.id, label: session.gameNameSnapshot,
    durationMs: null, startedAt, updatedAt: now, status: activityStatus(session),
    resumedAt: completed || paused ? null : resumedAt, elapsedMs,
  };
}
function sessionResumeTime(session, startedAt) {
  const end = session.pauses?.at(-1)?.endedAt;
  return Math.max(startedAt, end ? Date.parse(end) : startedAt);
}
function activityElapsed(session, { completed, paused, resumedAt }) {
  if (completed) return getDurationMinutes(session) * 60000;
  const end = paused ? Date.parse(session.pauses.at(-1).startedAt) : resumedAt;
  return getElapsedMilliseconds({ ...session, completedAt: null }, end);
}
function activityStatus(session) {
  if (session.status === 'completed') return 'completed';
  return session.status === 'paused' ? 'paused' : 'running';
}
export function synchronizeGameActivities(existing, data, options = {}) {
  const now = Date.now();
  const byId = new Map(data.sessions.map(session => [session.id, session]));
  const active = data.sessions.find(session => ['active', 'paused'].includes(session.status));
  const others = existing.filter(activity => activity.kind !== 'game');
  const tracked = existing.filter(activity => activity.kind === 'game');
  if (!options.replace && active && tracked.some(activity => activity.status !== 'completed' && !byId.has(activity.reference))) throw new Error('Another game activity is already running.');
  const retained = tracked.filter(activity => byId.has(activity.reference)).map(activity => gameActivityFor(byId.get(activity.reference), now));
  if (active && !retained.some(activity => activity.reference === active.id)) retained.push(gameActivityFor(active, now));
  const result = [...others, ...retained];
  if (!validateActivities(result)) throw new Error('Invalid shared game activity.');
  return result;
}
