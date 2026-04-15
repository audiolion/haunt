import { getDatabase } from './database';
import { BoosterPack, PackType } from '../types';

/**
 * Create a new booster pack for a user.
 */
export function createPack(userId: string, packType: PackType): BoosterPack {
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO booster_packs (user_id, pack_type) VALUES (?, ?)'
  ).run(userId, packType);

  return db.prepare(
    'SELECT * FROM booster_packs WHERE id = ?'
  ).get(result.lastInsertRowid) as BoosterPack;
}

/**
 * Get all unopened packs for a user.
 */
export function getUnopenedPacks(userId: string): BoosterPack[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM booster_packs WHERE user_id = ? AND opened_at IS NULL ORDER BY earned_at ASC'
  ).all(userId) as BoosterPack[];
}

/**
 * Get a specific pack by ID.
 */
export function getPack(packId: number): BoosterPack | undefined {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM booster_packs WHERE id = ?'
  ).get(packId) as BoosterPack | undefined;
}

/**
 * Mark a pack as opened with its contents and chosen item.
 */
export function openPack(packId: number, contents: string, chosen: string): void {
  const db = getDatabase();
  db.prepare(
    "UPDATE booster_packs SET opened_at = datetime('now'), contents = ?, chosen = ? WHERE id = ?"
  ).run(contents, chosen, packId);
}

/**
 * Get count of unopened packs for a user.
 */
export function getUnopenedPackCount(userId: string): number {
  const db = getDatabase();
  const row = db.prepare(
    'SELECT COUNT(*) as count FROM booster_packs WHERE user_id = ? AND opened_at IS NULL'
  ).get(userId) as { count: number };
  return row.count;
}

/**
 * Get count of unopened packs by type for a user.
 */
export function getUnopenedPacksByType(userId: string): Record<PackType, number> {
  const db = getDatabase();
  const rows = db.prepare(
    'SELECT pack_type, COUNT(*) as count FROM booster_packs WHERE user_id = ? AND opened_at IS NULL GROUP BY pack_type'
  ).all(userId) as { pack_type: PackType; count: number }[];

  const result: Record<PackType, number> = { spectral: 0, arcana: 0, relic: 0 };
  for (const row of rows) {
    result[row.pack_type] = row.count;
  }
  return result;
}
