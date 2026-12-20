import { getTotals } from './sessions.js';

export function buildComparison(data, gameId, playerIds) {
  const ids = [...new Set(playerIds)];
  const sessions = ids.length < 2 || !gameId ? [] : data.sessions.filter(session =>
    session.status === 'completed' && !session.isCollaborative && session.gameId === gameId &&
    ids.every(id => session.participants.some(player => player.playerId === id))
  );
  const players = ids.map(id => playerStats(data, sessions, id));
  return { sessions, players };
}

function playerStats(data, sessions, id) {
  const name = playerName(data, sessions, id);
  const stat = { playerId: id, name, wins: 0, losses: 0, ties: 0, scored: 0, high: null, low: null, average: null };
  const scores = [];
  for (const session of sessions) {
    stat[resultKey(session, id)] += 1;
    if (session.scoringMode !== 'win_loss_tie') scores.push(getTotals(session)[id]);
  }
  if (scores.length) {
    stat.scored = scores.length;
    stat.high = Math.max(...scores);
    stat.low = Math.min(...scores);
    stat.average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }
  return stat;
}

function playerName(data, sessions, id) {
  return data.players.find(player => player.id === id)?.name ||
    sessions.flatMap(session => session.participants).find(player => player.playerId === id)?.nameSnapshot || id;
}

function resultKey(session, id) {
  const won = session.winnerPlayerIds.includes(id);
  if (won && session.winnerPlayerIds.length > 1 || session.results.some(result => result.playerId === id && result.outcome === 'tie')) return 'ties';
  return won ? 'wins' : 'losses';
}
