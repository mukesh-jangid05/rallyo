export type MatchType = 'singles' | 'doubles';
export type MatchStatus = 'active' | 'completed';
export type GameLength = 11 | 15 | 21;
export type EventType = 'point' | 'side_out' | 'undo';

export interface Match {
  id: number;
  type: MatchType;
  player1_name: string;
  player2_name: string;
  player3_name?: string;  // doubles: team 1 player 2
  player4_name?: string;  // doubles: team 2 player 2
  team1_score: number;
  team2_score: number;
  game_length: GameLength;
  status: MatchStatus;
  winner?: string;
  current_server?: string;
  serving_team?: number;  // 1 or 2
  undo_count: number;
  created_at: string;
  updated_at: string;
}

export interface ScoreEvent {
  id: number;
  match_id: number;
  event_type: EventType;
  scoring_team?: number;
  scoring_player?: string;
  team1_score: number;
  team2_score: number;
  server?: string;
  timestamp: string;
}

export interface CreateMatchInput {
  type: MatchType;
  player1_name: string;
  player2_name: string;
  player3_name?: string;
  player4_name?: string;
  game_length: GameLength;
}

export interface MatchWithEvents extends Match {
  events: ScoreEvent[];
}
