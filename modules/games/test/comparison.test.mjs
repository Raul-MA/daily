import test from 'node:test';
import assert from 'node:assert/strict';
import { buildComparison } from '../src/backend/features/comparison.js';

function session(id, scores, winners, extra = {}) {
  return {
    id, gameId: 'game', status: 'completed', isCollaborative: false,
    scoringMode: 'highest_score_after_rounds', winnerPlayerIds: winners, results: [],
    participants: Object.keys(scores).map(playerId => ({ playerId, nameSnapshot: playerId })),
    rounds: [{ scores }], ...extra
  };
}

test('comparison includes completed shared sessions for the chosen game, including extra opponents', () => {
  const data = { players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], sessions: [
    session('one', { a: 10, b: -2, c: 15 }, ['c']),
    session('two', { a: 20, b: 20 }, ['a', 'b']),
    session('other', { a: 99, b: 1 }, ['a'], { gameId: 'other' }),
    session('missing', { a: 50, c: 1 }, ['a']),
    session('active', { a: 100, b: 1 }, ['a'], { status: 'active' }),
    session('coop', { a: 100, b: 1 }, [], { isCollaborative: true })
  ] };
  const result = buildComparison(data, 'game', ['a', 'b']);
  assert.equal(result.sessions.length, 2);
  assert.deepEqual(result.players.map(({ wins, losses, ties }) => [wins, losses, ties]), [[0, 1, 1], [0, 1, 1]]);
  assert.deepEqual(result.players.map(({ high, low, average }) => [high, low, average]), [[20, 10, 15], [20, -2, 9]]);
  assert.equal(buildComparison(data, 'game', ['a']).sessions.length, 0);
});

test('comparison treats outcome-only games as unscored and preserves explicit ties', () => {
  const data = { players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], sessions: [
    session('tie', { a: 0, b: 0 }, [], {
      scoringMode: 'win_loss_tie', results: [{ playerId: 'a', outcome: 'tie' }, { playerId: 'b', outcome: 'loss' }]
    })
  ] };
  const result = buildComparison(data, 'game', ['a', 'b']);
  assert.deepEqual(result.players.map(({ wins, losses, ties, high }) => [wins, losses, ties, high]), [[0, 0, 1, null], [0, 1, 0, null]]);
});
