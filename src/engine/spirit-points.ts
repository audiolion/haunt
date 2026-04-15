import { awardSP as dbAwardSP, getUserStats, incrementStat } from '../db/spirit-points';
import { createPack } from '../db/packs';
import { PackType } from '../types';

/** Pack threshold definitions: [spInterval, packType] */
const PACK_THRESHOLDS: [number, PackType][] = [
  [100, 'spectral'],
  [300, 'arcana'],
  [750, 'relic'],
];

export interface SPAwardResult {
  amount: number;
  newTotal: number;
  packsEarned: { type: PackType; id: number }[];
}

/**
 * Award Spirit Points to a user and check for pack thresholds.
 * Returns the award details including any packs earned.
 */
export function awardSP(
  userId: string,
  amount: number,
  reason: string,
  hauntingId?: number
): SPAwardResult {
  const oldStats = getUserStats(userId);
  const oldTotal = oldStats.total_sp;

  dbAwardSP(userId, amount, reason, hauntingId);

  const newTotal = oldTotal + amount;
  const packsEarned: { type: PackType; id: number }[] = [];

  // Check each threshold to see if we crossed a new milestone
  for (const [interval, packType] of PACK_THRESHOLDS) {
    const oldCount = Math.floor(oldTotal / interval);
    const newCount = Math.floor(newTotal / interval);
    const newPacks = newCount - oldCount;

    for (let i = 0; i < newPacks; i++) {
      const pack = createPack(userId, packType);
      incrementStat(userId, 'packs_earned');
      packsEarned.push({ type: packType, id: pack.id });
    }
  }

  return { amount, newTotal, packsEarned };
}

/** SP amounts for different events */
export const SP = {
  HAUNTING_RESOLVED: 50,
  SPEED_UNDER_30_MIN: 100,
  SPEED_UNDER_4H: 75,
  SURVIVED_BANSHEE: 25,
  HAUNTING_REPLY: 5,
  INVOKER_RESOLVED: 15,
  ACHIEVEMENT_EARNED: 25,
} as const;
