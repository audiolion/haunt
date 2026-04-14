import { EscalationTier } from '../types';
import { config } from '../config';

const TIERS: { minHours: number; tier: EscalationTier }[] = [
  { minHours: config.escalation.tier4AfterHours, tier: { tier: 4, name: 'Banshee', emoji: ':scream:' } },
  { minHours: config.escalation.tier3AfterHours, tier: { tier: 3, name: 'Poltergeist', emoji: ':imp:' } },
  { minHours: config.escalation.tier2AfterHours, tier: { tier: 2, name: 'Specter', emoji: ':skull:' } },
];

const DEFAULT_TIER: EscalationTier = { tier: 1, name: 'Whisper', emoji: ':ghost:' };

export function getTier(createdAt: string): EscalationTier {
  const elapsed = Date.now() - new Date(createdAt + 'Z').getTime();
  const elapsedHours = elapsed / (1000 * 60 * 60);

  for (const { minHours, tier } of TIERS) {
    if (elapsedHours >= minHours) return tier;
  }

  return DEFAULT_TIER;
}

export function formatElapsed(createdAt: string): string {
  const elapsed = Date.now() - new Date(createdAt + 'Z').getTime();
  const minutes = Math.floor(elapsed / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days === 1 ? '' : 's'}`;
  if (hours > 0) return `${hours} hour${hours === 1 ? '' : 's'}`;
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}
