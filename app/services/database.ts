import * as SQLite from 'expo-sqlite';
import { Match, ScoreEvent, CreateMatchInput, GameLength } from './types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('rallyo.db');
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = await getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS matches (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      type             TEXT NOT NULL,
      player1_name     TEXT NOT NULL,
      player2_name     TEXT NOT NULL,
      player3_name     TEXT,
      player4_name     TEXT,
      team1_score      INTEGER DEFAULT 0,
      team2_score      INTEGER DEFAULT 0,
      game_length      INTEGER NOT NULL,
      status           TEXT DEFAULT 'active',
      winner           TEXT,
      current_server   TEXT,
      serving_team     INTEGER,
      undo_count       INTEGER DEFAULT 0,
      created_at       TEXT NOT NULL,
      updated_at       TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS score_events (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id         INTEGER NOT NULL REFERENCES matches(id),
      event_type       TEXT NOT NULL,
      scoring_team     INTEGER,
      scoring_player   TEXT,
      team1_score      INTEGER NOT NULL,
      team2_score      INTEGER NOT NULL,
      server           TEXT,
      timestamp        TEXT NOT NULL
    );
  `);
}

export async function createMatch(input: CreateMatchInput): Promise<number> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const initialServer = input.type === 'singles' ? input.player1_name : input.player1_name;

  const result = await database.runAsync(
    `INSERT INTO matches
      (type, player1_name, player2_name, player3_name, player4_name,
       game_length, current_server, serving_team, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.type,
      input.player1_name,
      input.player2_name,
      input.player3_name ?? null,
      input.player4_name ?? null,
      input.game_length,
      initialServer,
      1,
      now,
      now,
    ]
  );

  return result.lastInsertRowId;
}

export async function getActiveMatch(): Promise<Match | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<Match>(
    `SELECT * FROM matches WHERE status = 'active' ORDER BY created_at DESC LIMIT 1`
  );
  return row ?? null;
}

export async function getMatchById(id: number): Promise<Match | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<Match>(
    `SELECT * FROM matches WHERE id = ?`,
    [id]
  );
  return row ?? null;
}

export async function getAllMatches(): Promise<Match[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Match>(
    `SELECT * FROM matches ORDER BY created_at DESC`
  );
  return rows;
}

export async function addScoreEvent(
  matchId: number,
  event: Omit<ScoreEvent, 'id' | 'match_id' | 'timestamp'>
): Promise<void> {
  const database = await getDatabase();
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO score_events
      (match_id, event_type, scoring_team, scoring_player,
       team1_score, team2_score, server, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      matchId,
      event.event_type,
      event.scoring_team ?? null,
      event.scoring_player ?? null,
      event.team1_score,
      event.team2_score,
      event.server ?? null,
      now,
    ]
  );
}

export async function updateMatch(
  id: number,
  updates: Partial<Match>
): Promise<void> {
  const database = await getDatabase();
  const now = new Date().toISOString();

  const fields = Object.keys(updates)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = ?`)
    .join(', ');

  const values = Object.values(updates).filter((_, i) =>
    Object.keys(updates)[i] !== 'id'
  );

  await database.runAsync(
    `UPDATE matches SET ${fields}, updated_at = ? WHERE id = ?`,
    [...values, now, id]
  );
}

export async function getScoreEvents(matchId: number): Promise<ScoreEvent[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<ScoreEvent>(
    `SELECT * FROM score_events WHERE match_id = ? ORDER BY id ASC`,
    [matchId]
  );
  return rows;
}

export async function getLastScoreEvent(matchId: number): Promise<ScoreEvent | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<ScoreEvent>(
    `SELECT * FROM score_events WHERE match_id = ? ORDER BY id DESC LIMIT 1`,
    [matchId]
  );
  return row ?? null;
}

export async function deleteLastScoreEvent(matchId: number): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `DELETE FROM score_events WHERE id = (
       SELECT id FROM score_events WHERE match_id = ? ORDER BY id DESC LIMIT 1
     )`,
    [matchId]
  );
}

export async function abandonMatch(id: number): Promise<void> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  await database.runAsync(
    `UPDATE matches SET status = 'completed', updated_at = ? WHERE id = ?`,
    [now, id]
  );
}
