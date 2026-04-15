import { getDatabase } from './database';
import { SPTransaction, UserStats } from '../types';

// --- Spirit Points ---

export function awardSP(userId: string, amount: number, reason: string, hauntingId?: number): void {
  const db = getDatabase();
  db.prepare(
    'INSERT INTO spirit_points (user_id, amount, reason, haunting_id) VALUES (?, ?, ?, ?)'
  ).run(userId, amount, reason, hauntingId ?? null);

  // Upsert user_stats
  db.prepare(`
    INSERT INTO user_stats (user_id, total_sp)
    VALUES (?, ?)
    ON CONFLICT (user_id)
    DO UPDATE SET total_sp = total_sp + ?
  `).run(userId, amount, amount);
}

export function getUserSP(userId: string): number {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT total_sp FROM user_stats WHERE user_id = ?'
  ).get(userId) as { total_sp: number } | undefined;
  return row?.total_sp ?? 0;
}

export function getSPHistory(userId: string, limit = 20): SPTransaction[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM spirit_points WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
  ).all(userId, limit) as SPTransaction[];
}

// --- User Stats ---

export function getUserStats(userId: string): UserStats {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM user_stats WHERE user_id = ?').get(userId) as UserStats | undefined;
  return row ?? {
    user_id: userId,
    total_sp: 0,
    packs_earned: 0,
    packs_opened: 0,
    times_haunted: 0,
    times_invoked: 0,
    fast_reviews: 0,
    hauntings_resolved: 0,
    last_haunted_at: null,
  };
}

export function ensureUserStats(userId: string): void {
  const db = getDatabase();
  db.prepare(
    'INSERT OR IGNORE INTO user_stats (user_id) VALUES (?)'
  ).run(userId);
}

export function incrementStat(userId: string, stat: 'times_haunted' | 'times_invoked' | 'fast_reviews' | 'hauntings_resolved' | 'packs_earned' | 'packs_opened'): void {
  const db = getDatabase();
  ensureUserStats(userId);
  db.prepare(
    `UPDATE user_stats SET ${stat} = ${stat} + 1 WHERE user_id = ?`
  ).run(userId);
}

export function setLastHauntedAt(userId: string): void {
  const db = getDatabase();
  ensureUserStats(userId);
  db.prepare(
    "UPDATE user_stats SET last_haunted_at = datetime('now') WHERE user_id = ?"
  ).run(userId);
}
