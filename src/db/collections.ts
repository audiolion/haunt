import { getDatabase } from './database';
import { RuneEntry, RelicEntry } from '../types';

// --- Rune Collection ---

export const RUNE_MAX_LEVEL = 5;

export function getRuneCollection(userId: string): RuneEntry[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT rune_name, level, first_seen_at, last_drawn_at FROM rune_collection WHERE user_id = ? ORDER BY first_seen_at ASC'
  ).all(userId) as RuneEntry[];
}

export function getRune(userId: string, runeName: string): RuneEntry | undefined {
  const db = getDatabase();
  return db.prepare(
    'SELECT rune_name, level, first_seen_at, last_drawn_at FROM rune_collection WHERE user_id = ? AND rune_name = ?'
  ).get(userId, runeName) as RuneEntry | undefined;
}

/**
 * Add a rune to a user's collection, or level it up if already owned.
 * Returns { isNew, newLevel }.
 */
export function addRune(userId: string, runeName: string): { isNew: boolean; newLevel: number } {
  const db = getDatabase();
  const existing = getRune(userId, runeName);

  if (!existing) {
    db.prepare(
      'INSERT INTO rune_collection (user_id, rune_name) VALUES (?, ?)'
    ).run(userId, runeName);
    return { isNew: true, newLevel: 1 };
  }

  const newLevel = Math.min(existing.level + 1, RUNE_MAX_LEVEL);
  db.prepare(
    "UPDATE rune_collection SET level = ?, last_drawn_at = datetime('now') WHERE user_id = ? AND rune_name = ?"
  ).run(newLevel, userId, runeName);
  return { isNew: false, newLevel };
}

export function getRuneCount(userId: string): number {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT COUNT(*) as count FROM rune_collection WHERE user_id = ?'
  ).get(userId) as { count: number };
  return row.count;
}

// --- Relic Collection ---

export function getRelicCollection(userId: string): RelicEntry[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT relic_name, earned_at, achievement FROM relic_collection WHERE user_id = ? ORDER BY earned_at ASC'
  ).all(userId) as RelicEntry[];
}

export function hasRelic(userId: string, relicName: string): boolean {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT 1 FROM relic_collection WHERE user_id = ? AND relic_name = ?'
  ).get(userId, relicName);
  return !!row;
}

export function addRelic(userId: string, relicName: string, achievement: string): void {
  const db = getDatabase();
  db.prepare(
    'INSERT OR IGNORE INTO relic_collection (user_id, relic_name, achievement) VALUES (?, ?, ?)'
  ).run(userId, relicName, achievement);
}

export function getRelicCount(userId: string): number {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT COUNT(*) as count FROM relic_collection WHERE user_id = ?'
  ).get(userId) as { count: number };
  return row.count;
}
