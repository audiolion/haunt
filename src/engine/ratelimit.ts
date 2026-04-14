import { getLastReplyAt, recordReply } from '../db/hauntings';
import { config } from '../config';

const TIER_WINDOWS_MS: Record<number, number> = {
  1: config.rateLimit.tier1Minutes * 60 * 1000,
  2: config.rateLimit.tier2Minutes * 60 * 1000,
  3: config.rateLimit.tier3Minutes * 60 * 1000,
  4: config.rateLimit.tier4Minutes * 60 * 1000,
};

export function shouldReply(hauntingId: number, channelId: string, tier: number): boolean {
  const lastReply = getLastReplyAt(hauntingId, channelId);
  if (!lastReply) return true;

  const elapsed = Date.now() - new Date(lastReply + 'Z').getTime();
  return elapsed >= (TIER_WINDOWS_MS[tier] ?? TIER_WINDOWS_MS[1]);
}

export { recordReply };
