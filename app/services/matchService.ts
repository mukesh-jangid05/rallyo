import {
  getMatchById,
  addScoreEvent,
  updateMatch,
  deleteLastScoreEvent,
  getLastScoreEvent,
  getScoreEvents,
  abandonMatch as dbAbandonMatch,
} from './database';
import { Match, ScoreEvent, MatchType } from './types';

const MAX_UNDOS = 3;

export interface ScoringState {
  team1Score: number;
  team2Score: number;
  currentServer: string;
  servingTeam: number;
  undoCount: number;
  gameOver: boolean;
  winner?: string;
}

/** Add a point to the scoring team */
export async function addPoint(match: Match, scoringTeam: 1 | 2): Promise<ScoringState> {
  const newTeam1Score = scoringTeam === 1 ? match.team1_score + 1 : match.team1_score;
  const newTeam2Score = scoringTeam === 2 ? match.team2_score + 1 : match.team2_score;

  const scoringPlayer =
    scoringTeam === 1 ? match.player1_name : match.player2_name;

  // Check win condition
  const isWin = checkWin(
    scoringTeam === 1 ? newTeam1Score : newTeam2Score,
    scoringTeam === 1 ? newTeam2Score : newTeam1Score,
    match.game_length
  );

  // Determine new server (serving team keeps serve on point)
  const newServer = match.type === 'singles'
    ? scoreSinglesServer(match, scoringTeam)
    : scoresDoublesServer(match, scoringTeam);

  await addScoreEvent(match.id, {
    event_type: 'point',
    scoring_team: scoringTeam,
    scoring_player: scoringPlayer,
    team1_score: newTeam1Score,
    team2_score: newTeam2Score,
    server: newServer.server,
  });

  const winner = isWin
    ? (scoringTeam === 1 ? match.player1_name : match.player2_name)
    : undefined;

  await updateMatch(match.id, {
    team1_score: newTeam1Score,
    team2_score: newTeam2Score,
    current_server: newServer.server,
    serving_team: newServer.servingTeam,
    status: isWin ? 'completed' : 'active',
    winner: winner,
  });

  return {
    team1Score: newTeam1Score,
    team2Score: newTeam2Score,
    currentServer: newServer.server,
    servingTeam: newServer.servingTeam,
    undoCount: match.undo_count,
    gameOver: isWin,
    winner,
  };
}

/** Side out — transfer serve to other team */
export async function sideOut(match: Match): Promise<ScoringState> {
  const newServingTeam = match.serving_team === 1 ? 2 : 1;
  const newServer =
    newServingTeam === 1 ? match.player1_name : match.player2_name;

  await addScoreEvent(match.id, {
    event_type: 'side_out',
    team1_score: match.team1_score,
    team2_score: match.team2_score,
    server: newServer,
  });

  await updateMatch(match.id, {
    current_server: newServer,
    serving_team: newServingTeam,
  });

  return {
    team1Score: match.team1_score,
    team2Score: match.team2_score,
    currentServer: newServer,
    servingTeam: newServingTeam,
    undoCount: match.undo_count,
    gameOver: false,
  };
}

/** Undo last point — max 3 times */
export async function undoLastPoint(match: Match): Promise<ScoringState | null> {
  if (match.undo_count >= MAX_UNDOS) return null;

  const lastEvent = await getLastScoreEvent(match.id);
  if (!lastEvent || lastEvent.event_type === 'undo') return null;

  await deleteLastScoreEvent(match.id);

  // Recalculate state from remaining events
  const events = await getScoreEvents(match.id);
  const lastKnown = events[events.length - 1];

  const restoredServer = lastKnown?.server ?? match.player1_name;
  const restoredTeam1 = lastKnown?.team1_score ?? 0;
  const restoredTeam2 = lastKnown?.team2_score ?? 0;

  const newUndoCount = match.undo_count + 1;

  await updateMatch(match.id, {
    team1_score: restoredTeam1,
    team2_score: restoredTeam2,
    current_server: restoredServer,
    undo_count: newUndoCount,
    status: 'active',
    winner: undefined,
  });

  return {
    team1Score: restoredTeam1,
    team2Score: restoredTeam2,
    currentServer: restoredServer,
    servingTeam: match.serving_team ?? 1,
    undoCount: newUndoCount,
    gameOver: false,
  };
}

export async function abandonMatch(matchId: number): Promise<void> {
  await dbAbandonMatch(matchId);
}

// ─── Private helpers ──────────────────────────────────────────────────────────

function checkWin(winnerScore: number, loserScore: number, gameLength: number): boolean {
  return winnerScore >= gameLength && winnerScore - loserScore >= 2;
}

function scoreSinglesServer(
  match: Match,
  scoringTeam: 1 | 2
): { server: string; servingTeam: number } {
  const isServingTeamScored = match.serving_team === scoringTeam;
  if (isServingTeamScored) {
    // Server scores — keep serving
    return { server: match.current_server!, servingTeam: match.serving_team! };
  } else {
    // Server loses — side out
    const newServingTeam = scoringTeam;
    const newServer = newServingTeam === 1 ? match.player1_name : match.player2_name;
    return { server: newServer, servingTeam: newServingTeam };
  }
}

function scoresDoublesServer(
  match: Match,
  scoringTeam: 1 | 2
): { server: string; servingTeam: number } {
  const isServingTeamScored = match.serving_team === scoringTeam;
  if (isServingTeamScored) {
    return { server: match.current_server!, servingTeam: match.serving_team! };
  } else {
    const newServingTeam = scoringTeam;
    const newServer = newServingTeam === 1 ? match.player1_name : match.player2_name;
    return { server: newServer, servingTeam: newServingTeam };
  }
}
