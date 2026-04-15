import { getDatabase } from './database';
import { Haunting, ResolvedBy } from '../types';

interface CreateHauntingParams {
  targetUser: string;
  invokerUser: string;
  prUrl: string;
  prOwner: string;
  prRepo: string;
  prNumber: number;
  channelId: string;
}

export function createHaunting(params: CreateHauntingParams): Haunting {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO hauntings (target_user, invoker_user, pr_url, pr_owner, pr_repo, pr_number, channel_id)
    VALUES (@targetUser, @invokerUser, @prUrl, @prOwner, @prRepo, @prNumber, @channelId)
  `);

  const result = stmt.run({
    targetUser: params.targetUser,
    invokerUser: params.invokerUser,
    prUrl: params.prUrl,
    prOwner: params.prOwner,
    prRepo: params.prRepo,
    prNumber: params.prNumber,
    channelId: params.channelId,
  });

  return db.prepare('SELECT * FROM hauntings WHERE id = ?').get(result.lastInsertRowid) as Haunting;
}

export function getActiveHauntingsForUser(targetUser: string): Haunting[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM hauntings WHERE target_user = ? AND resolved_at IS NULL ORDER BY created_at ASC'
  ).all(targetUser) as Haunting[];
}

export function getActiveHauntingByPR(prOwner: string, prRepo: string, prNumber: number): Haunting[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM hauntings WHERE pr_owner = ? AND pr_repo = ? AND pr_number = ? AND resolved_at IS NULL'
  ).all(prOwner, prRepo, prNumber) as Haunting[];
}

export function getActiveHauntingById(id: number): Haunting | undefined {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM hauntings WHERE id = ? AND resolved_at IS NULL'
  ).get(id) as Haunting | undefined;
}

export function getAllActiveHauntings(): Haunting[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM hauntings WHERE resolved_at IS NULL ORDER BY created_at ASC'
  ).all() as Haunting[];
}

function computeDurationMinutes(createdAt: string): number {
  const created = new Date(createdAt + 'Z').getTime();
  return Math.floor((Date.now() - created) / (1000 * 60));
}

export function resolveHaunting(id: number, resolvedBy: ResolvedBy): void {
  const db = getDatabase();
  const haunting = db.prepare('SELECT created_at FROM hauntings WHERE id = ?').get(id) as { created_at: string } | undefined;
  const duration = haunting ? computeDurationMinutes(haunting.created_at) : null;
  db.prepare(
    "UPDATE hauntings SET resolved_at = datetime('now'), resolved_by = ?, review_duration_minutes = ? WHERE id = ? AND resolved_at IS NULL"
  ).run(resolvedBy, duration, id);
}

export function resolveHauntingsByPR(prOwner: string, prRepo: string, prNumber: number, resolvedBy: ResolvedBy): Haunting[] {
  const db = getDatabase();
  const hauntings = getActiveHauntingByPR(prOwner, prRepo, prNumber);
  for (const h of hauntings) {
    resolveHaunting(h.id, resolvedBy);
  }
  return hauntings;
}

export function resolveAllForUser(targetUser: string, resolvedBy: ResolvedBy): Haunting[] {
  const db = getDatabase();
  const hauntings = getActiveHauntingsForUser(targetUser);
  for (const h of hauntings) {
    resolveHaunting(h.id, resolvedBy);
  }
  return hauntings;
}

export function getLastReplyAt(hauntingId: number, channelId: string): string | null {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT last_reply_at FROM rate_limits WHERE haunting_id = ? AND channel_id = ?'
  ).get(hauntingId, channelId) as { last_reply_at: string } | undefined;
  return row?.last_reply_at ?? null;
}

export function recordReply(hauntingId: number, channelId: string): void {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO rate_limits (haunting_id, channel_id, last_reply_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT (haunting_id, channel_id)
    DO UPDATE SET last_reply_at = datetime('now')
  `).run(hauntingId, channelId);
}

// --- Tarot collection (kept for pack system) ---

export interface CollectionEntry {
  card_name: string;
  first_seen_at: string;
  times_drawn: number;
}

export function getUserCollection(userId: string): CollectionEntry[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT card_name, first_seen_at, times_drawn FROM user_collection WHERE user_id = ? ORDER BY first_seen_at ASC'
  ).all(userId) as CollectionEntry[];
}

/**
 * Add a tarot card to a user's lifetime collection (called from pack system).
 * Returns true if this is a lifetime first.
 */
export function addTarotToCollection(userId: string, cardName: string): boolean {
  const db = getDatabase();
  const result = db.prepare(`
    INSERT INTO user_collection (user_id, card_name)
    VALUES (?, ?)
    ON CONFLICT (user_id, card_name)
    DO UPDATE SET times_drawn = times_drawn + 1
  `).run(userId, cardName);

  return result.changes === 1 && (
    db.prepare(
      'SELECT times_drawn FROM user_collection WHERE user_id = ? AND card_name = ?'
    ).get(userId, cardName) as { times_drawn: number }
  ).times_drawn === 1;
}

export function getTarotCollectionCount(userId: string): number {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT COUNT(*) as count FROM user_collection WHERE user_id = ?'
  ).get(userId) as { count: number };
  return row.count;
}
