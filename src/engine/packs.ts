import { getUserCollection } from '../db/hauntings';
import { getRuneCollection } from '../db/collections';
import { getCompletedAchievements } from '../db/achievements';
import { hasRelic } from '../db/collections';
import { getRelicForAchievement } from '../slack/messages/relics';
import { TAROT_CARD_NAMES } from '../slack/messages/tarot';
import { RUNE_NAMES } from '../slack/messages/runes';
import { PackType, PackItem } from '../types';
import { pickRandom } from '../slack/messages/formatter';

/**
 * Generate the contents of a booster pack for a user.
 * Contents are generated at open time so the pool reflects current collection state.
 */
export function generatePackContents(packType: PackType, userId: string): PackItem[] {
  switch (packType) {
    case 'spectral':
      return generateSpectralPack(userId);
    case 'arcana':
      return generateArcanaPack(userId);
    case 'relic':
      return generateRelicPack(userId);
  }
}

/**
 * Spectral Pack: 3 items from mixed pool (runes + tarot).
 * 70% chance each item is drawn from unseen pool, 30% from full pool.
 */
function generateSpectralPack(userId: string): PackItem[] {
  const ownedTarot = new Set(getUserCollection(userId).map((c) => c.card_name));
  const ownedRunes = new Set(getRuneCollection(userId).map((r) => r.rune_name));

  const unseenTarot = TAROT_CARD_NAMES.filter((n) => !ownedTarot.has(n));
  const unseenRunes = RUNE_NAMES.filter((n) => !ownedRunes.has(n));

  const allItems: PackItem[] = [
    ...TAROT_CARD_NAMES.map((n) => ({ type: 'tarot' as const, name: n, isNew: !ownedTarot.has(n) })),
    ...RUNE_NAMES.map((n) => ({ type: 'rune' as const, name: n, isNew: !ownedRunes.has(n) })),
  ];

  const unseenItems: PackItem[] = [
    ...unseenTarot.map((n) => ({ type: 'tarot' as const, name: n, isNew: true })),
    ...unseenRunes.map((n) => ({ type: 'rune' as const, name: n, isNew: true })),
  ];

  const items: PackItem[] = [];
  const chosen = new Set<string>();

  for (let i = 0; i < 3; i++) {
    const useUnseen = unseenItems.length > 0 && Math.random() < 0.7;
    const pool = useUnseen ? unseenItems : allItems;

    // Pick from pool, avoiding duplicates within this pack
    const available = pool.filter((item) => !chosen.has(`${item.type}:${item.name}`));
    if (available.length === 0) {
      // Fallback to full pool
      const fallback = allItems.filter((item) => !chosen.has(`${item.type}:${item.name}`));
      if (fallback.length === 0) break;
      const pick = pickRandom(fallback);
      items.push(pick);
      chosen.add(`${pick.type}:${pick.name}`);
    } else {
      const pick = pickRandom(available);
      items.push(pick);
      chosen.add(`${pick.type}:${pick.name}`);
    }
  }

  return items;
}

/**
 * Arcana Pack: 3 tarot cards, preferring ones the user doesn't have.
 * If user has all tarot, falls back to runes.
 */
function generateArcanaPack(userId: string): PackItem[] {
  const ownedTarot = new Set(getUserCollection(userId).map((c) => c.card_name));
  const unseenTarot = TAROT_CARD_NAMES.filter((n) => !ownedTarot.has(n));

  let pool: PackItem[];
  if (unseenTarot.length >= 3) {
    pool = unseenTarot.map((n) => ({ type: 'tarot' as const, name: n, isNew: true }));
  } else if (unseenTarot.length > 0) {
    // Mix unseen tarot with runes to fill 3 slots
    const ownedRunes = new Set(getRuneCollection(userId).map((r) => r.rune_name));
    pool = [
      ...unseenTarot.map((n) => ({ type: 'tarot' as const, name: n, isNew: true })),
      ...RUNE_NAMES.map((n) => ({ type: 'rune' as const, name: n, isNew: !ownedRunes.has(n) })),
    ];
  } else {
    // All tarot collected — fall back to runes
    const ownedRunes = new Set(getRuneCollection(userId).map((r) => r.rune_name));
    pool = RUNE_NAMES.map((n) => ({ type: 'rune' as const, name: n, isNew: !ownedRunes.has(n) }));
  }

  const items: PackItem[] = [];
  const chosen = new Set<string>();

  for (let i = 0; i < 3; i++) {
    const available = pool.filter((item) => !chosen.has(`${item.type}:${item.name}`));
    if (available.length === 0) break;
    const pick = pickRandom(available);
    items.push(pick);
    chosen.add(`${pick.type}:${pick.name}`);
  }

  return items;
}

/**
 * Relic Pack: 1 relic for a completed-but-unclaimed achievement.
 * If none available, converts to a Spectral Pack.
 */
function generateRelicPack(userId: string): PackItem[] {
  const completed = getCompletedAchievements(userId);

  // Find achievements that have relics the user hasn't claimed
  const availableRelics: { name: string; achievement: string }[] = [];
  for (const achievement of completed) {
    const relic = getRelicForAchievement(achievement.achievement);
    if (relic && !hasRelic(userId, relic.name)) {
      availableRelics.push({ name: relic.name, achievement: achievement.achievement });
    }
  }

  if (availableRelics.length === 0) {
    // Convert to Spectral Pack
    return generateSpectralPack(userId);
  }

  // Relic packs auto-reveal 1 item (no choice needed)
  // We still return it as a single-item array for consistency
  const picked = pickRandom(availableRelics);
  return [{ type: 'rune' as const, name: picked.name, isNew: true }];
  // Note: relic packs are handled specially in the UI — the type field is overridden
}
