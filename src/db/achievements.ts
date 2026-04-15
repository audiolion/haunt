import { getDatabase } from './database';
import { AchievementProgress } from '../types';

/**
 * Get a single achievement's progress for a user.
 */
export function getAchievement(userId: string, achievement: string): AchievementProgress | undefined {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM achievements WHERE user_id = ? AND achievement = ?'
  ).get(userId, achievement) as AchievementProgress | undefined;
}

/**
 * Get all achievement progress for a user.
 */
export function getAllAchievements(userId: string): AchievementProgress[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM achievements WHERE user_id = ? ORDER BY achievement ASC'
  ).all(userId) as AchievementProgress[];
}

/**
 * Initialize an achievement for a user if it doesn't exist.
 */
export function ensureAchievement(userId: string, achievement: string, target: number): void {
  const db = getDatabase();
  db.prepare(
    'INSERT OR IGNORE INTO achievements (user_id, achievement, target) VALUES (?, ?, ?)'
  ).run(userId, achievement, target);
}

/**
 * Increment achievement progress. Returns true if the achievement was just completed.
 */
export function incrementAchievement(userId: string, achievement: string, target: number, amount = 1): boolean {
  const db = getDatabase();
  ensureAchievement(userId, achievement, target);

  const current = getAchievement(userId, achievement)!;
  if (current.completed_at) return false; // Already completed

  const newProgress = Math.min(current.progress + amount, target);
  const justCompleted = newProgress >= target;

  if (justCompleted) {
    db.prepare(
      "UPDATE achievements SET progress = ?, completed_at = datetime('now') WHERE user_id = ? AND achievement = ?"
    ).run(newProgress, userId, achievement);
  } else {
    db.prepare(
      'UPDATE achievements SET progress = ? WHERE user_id = ? AND achievement = ?'
    ).run(newProgress, userId, achievement);
  }

  return justCompleted;
}

/**
 * Set achievement progress to an absolute value (for collection-count based achievements).
 * Returns true if the achievement was just completed.
 */
export function setAchievementProgress(userId: string, achievement: string, target: number, progress: number): boolean {
  const db = getDatabase();
  ensureAchievement(userId, achievement, target);

  const current = getAchievement(userId, achievement)!;
  if (current.completed_at) return false;

  const justCompleted = progress >= target;

  if (justCompleted) {
    db.prepare(
      "UPDATE achievements SET progress = ?, completed_at = datetime('now') WHERE user_id = ? AND achievement = ?"
    ).run(progress, userId, achievement);
  } else {
    db.prepare(
      'UPDATE achievements SET progress = ? WHERE user_id = ? AND achievement = ?'
    ).run(progress, userId, achievement);
  }

  return justCompleted;
}

/**
 * Check if an achievement is completed.
 */
export function isAchievementCompleted(userId: string, achievement: string): boolean {
  const current = getAchievement(userId, achievement);
  return !!current?.completed_at;
}

/**
 * Get all completed achievements for a user.
 */
export function getCompletedAchievements(userId: string): AchievementProgress[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM achievements WHERE user_id = ? AND completed_at IS NOT NULL ORDER BY completed_at ASC'
  ).all(userId) as AchievementProgress[];
}
