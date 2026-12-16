import test from 'node:test';
import assert from 'node:assert/strict';
import { getDurationMinutes, getElapsedMilliseconds } from '../src/backend/features/sessions.js';
import { validateSession } from '../src/backend/core/validation/session.js';
import { createEmptyData } from '../src/backend/core/schema.js';
import { createPlayer } from '../src/backend/features/players.js';
import { createGame } from '../src/backend/features/games.js';
import { startSession, pauseSession, updateScore, updateOutcome, updateCollaborativeOutcome } from '../src/backend/features/sessions.js';

test('duration sums play periods, clips pauses to edited timing and honors overrides', () => {
  const session = {
    status: 'completed', startedAt: '2026-01-01T10:00:00Z', completedAt: '2026-01-01T11:00:00Z',
    pauses: [
      { startedAt: '2026-01-01T10:10:00Z', endedAt: '2026-01-01T10:30:00Z' },
      { startedAt: '2026-01-01T10:40:00Z', endedAt: '2026-01-01T10:45:00Z' },
    ],
  };
  assert.equal(getDurationMinutes(session), 35);
  assert.equal(getDurationMinutes({ ...session, startedAt: '2026-01-01T10:20:00Z' }), 25);
  assert.equal(getDurationMinutes({ ...session, durationMinutesOverride: 12 }), 12);
  const paused = { ...session, status: 'paused', completedAt: null, pauses: [{ startedAt: '2026-01-01T10:10:00Z', endedAt: null }] };
  assert.equal(getElapsedMilliseconds(paused, Date.parse('2026-01-01T12:00:00Z')), 600000);
});

test('pause intervals reject malformed, overlapping and inconsistent backup data', () => {
  const session = {
    gameId: 'game', status: 'paused', participants: [{}, {}], rounds: [],
    startedAt: '2026-01-01T10:00:00Z',
    pauses: [{ startedAt: '2026-01-01T10:10:00Z', endedAt: null }],
  };
  const data = { games: [{ id: 'game' }], sessions: [session] };
  assert.deepEqual(validateSession(session, data), []);
  for (const pauses of [
    [{ startedAt: 'invalid', endedAt: null }],
    [{ startedAt: '2026-01-01T10:10:00Z', endedAt: '2026-01-01T10:05:00Z' }],
    [{ startedAt: '2026-01-01T10:10:00Z', endedAt: null }, { startedAt: '2026-01-01T10:20:00Z', endedAt: null }],
    [],
  ]) assert.ok(validateSession({ ...session, pauses }, data).length);
});

test('all scoring modes reject edits while paused and resume into the same session', () => {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  };
  let data = createEmptyData();
  data = createPlayer(data, { name: 'Ada' }).data;
  data = createPlayer(data, { name: 'Grace' }).data;
  const cases = [
    { scoringMode: 'highest_score_after_rounds', edit: (paused, id) => updateScore(paused, { sessionId: id, roundId: paused.sessions[0].rounds[0].id, playerId: paused.players[0].id }, 1) },
    { scoringMode: 'first_to_points', edit: (paused, id) => updateScore(paused, { sessionId: id, roundId: paused.sessions[0].rounds[0].id, playerId: paused.players[0].id }, 1) },
    { scoringMode: 'win_loss_tie', edit: (paused, id) => updateOutcome(paused, id, paused.players[0].id, 'win') },
    { scoringMode: 'highest_score_after_rounds', collaborative: true, edit: (paused, id) => updateCollaborativeOutcome(paused, id, 'win') },
  ];
  for (const item of cases) {
    const game = createGame(data, {
      name: item.scoringMode, scoringMode: item.scoringMode, isCollaborative: Boolean(item.collaborative),
      roundCount: 3, targetScore: 10, higherScoreWins: true,
    }).data;
    const started = startSession(game, { gameId: game.games[0].id, playerIds: data.players.map(player => player.id) }).data;
    const paused = pauseSession(started, started.sessions[0].id).data;
    const result = item.edit(paused, paused.sessions[0].id);
    assert.match(result.errors.join(' '), /active session/);
    assert.equal(result.data.sessions[0].status, 'paused');
  }
});
