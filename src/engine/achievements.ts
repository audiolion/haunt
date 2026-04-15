import { incrementAchievement, setAchievementProgress } from '../db/achievements';
import { addRelic, getRelicCount } from '../db/collections';
import { getUserStats } from '../db/spirit-points';
import { getTarotCollectionCount } from '../db/hauntings';
import { getRuneCount } from '../db/collections';
import { getRelicForAchievement } from '../slack/messages/relics';
import { ACHIEVEMENT_DEFS, formatAchievementUnlock } from '../slack/messages/achievements';
import { awardSP, SP } from './spirit-points';
import { AchievementEvent } from '../types';

export interface AchievementResult {
  unlocked: string[];  // achievement IDs that were just unlocked
  announcements: string[];  // formatted Slack messages for each unlock
}

/**
 * Check and update achievements for a user after an event.
 *
 * @param userId - Slack user ID
 * @param event - what just happened
 * @param meta - additional context (e.g., durationMinutes for resolution)
 */
export function checkAchievements(
  userId: string,
  event: AchievementEvent,
  meta?: { durationMinutes?: number; tier?: number }
): AchievementResult {
  const result: AchievementResult = { unlocked: [], announcements: [] };

  if (event === 'haunting_created') {
    checkHauntingCreated(userId, result);
  } else if (event === 'haunting_resolved') {
    checkHauntingResolved(userId, result, meta);
  } else if (event === 'pack_opened') {
    checkPackOpened(userId, result);
  } else if (event === 'relic_earned') {
    checkRelicEarned(userId, result);
  }

  // Check "The Unbothered" lazily on any event
  checkUnbothered(userId, result);

  // Award SP for each achievement unlocked
  for (const achievementId of result.unlocked) {
    awardSP(userId, SP.ACHIEVEMENT_EARNED, `achievement: ${achievementId}`);

    // Award relic if applicable
    const relic = getRelicForAchievement(achievementId);
    if (relic) {
      addRelic(userId, relic.name, achievementId);
      // Recursively check if earning this relic completed "The Lich"
      const lichResult = checkAchievements(userId, 'relic_earned');
      result.unlocked.push(...lichResult.unlocked);
      result.announcements.push(...lichResult.announcements);
    }
  }

  return result;
}

function checkHauntingCreated(userId: string, result: AchievementResult): void {
  const stats = getUserStats(userId);

  // First Blood — get haunted for the first time
  if (tryIncrement(userId, 'first_blood', 1, result)) return;

  // Frequent Flyer — be haunted 10 times
  trySetProgress(userId, 'frequent_flyer', 10, stats.times_haunted, result);

  // Summoner — cast your first haunting
  trySetProgress(userId, 'summoner', 1, stats.times_invoked, result);

  // Plague Bringer — cast 10 hauntings
  trySetProgress(userId, 'plague_bringer', 10, stats.times_invoked, result);
}

function checkHauntingResolved(
  userId: string,
  result: AchievementResult,
  meta?: { durationMinutes?: number; tier?: number }
): void {
  const stats = getUserStats(userId);

  // The Penitent — resolve a haunting via review
  tryIncrement(userId, 'the_penitent', 1, result);

  // Bone Collector — resolve 3 hauntings by reviewing
  trySetProgress(userId, 'bone_collector', 3, stats.hauntings_resolved, result);

  if (meta?.durationMinutes !== undefined) {
    // Quicksilver — resolve in under 30 minutes
    if (meta.durationMinutes < 30) {
      tryIncrement(userId, 'quicksilver', 1, result);
    }

    // Early Riser — resolve 5 hauntings before Specter tier (<4h = 240min)
    if (meta.durationMinutes < 240) {
      tryIncrement(userId, 'early_riser', 5, result);
    }
  }

  if (meta?.tier !== undefined) {
    // Scream Survivor — reach Banshee tier
    if (meta.tier === 4) {
      tryIncrement(userId, 'scream_survivor', 1, result);
    }
  }
}

function checkPackOpened(userId: string, result: AchievementResult): void {
  // Fortune's Fool — collect all 12 tarot cards
  const tarotCount = getTarotCollectionCount(userId);
  trySetProgress(userId, 'fortunes_fool', 12, tarotCount, result);

  // Runic Scholar — collect all 8 runes
  const runeCount = getRuneCount(userId);
  trySetProgress(userId, 'runic_scholar', 8, runeCount, result);
}

function checkRelicEarned(userId: string, result: AchievementResult): void {
  // The Lich — earn all other 9 relics
  const relicCount = getRelicCount(userId);
  // Exclude The Lich's Grimoire itself from the count
  trySetProgress(userId, 'the_lich', 9, relicCount, result);
}

function checkUnbothered(userId: string, result: AchievementResult): void {
  const stats = getUserStats(userId);
  if (!stats.last_haunted_at) return;

  const lastHaunted = new Date(stats.last_haunted_at + 'Z').getTime();
  const daysSince = (Date.now() - lastHaunted) / (1000 * 60 * 60 * 24);
  trySetProgress(userId, 'the_unbothered', 30, Math.floor(daysSince), result);
}

// --- Helpers ---

function tryIncrement(userId: string, achievementId: string, target: number, result: AchievementResult): boolean {
  const justCompleted = incrementAchievement(userId, achievementId, target);
  if (justCompleted) {
    result.unlocked.push(achievementId);
    result.announcements.push(formatAchievementUnlock(achievementId));
  }
  return justCompleted;
}

function trySetProgress(userId: string, achievementId: string, target: number, progress: number, result: AchievementResult): boolean {
  const justCompleted = setAchievementProgress(userId, achievementId, target, progress);
  if (justCompleted) {
    result.unlocked.push(achievementId);
    result.announcements.push(formatAchievementUnlock(achievementId));
  }
  return justCompleted;
}
