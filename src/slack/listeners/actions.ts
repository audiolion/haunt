import { App } from '@slack/bolt';
import { getPack, openPack } from '../../db/packs';
import { addTarotToCollection } from '../../db/hauntings';
import { addRune } from '../../db/collections';
import { incrementStat } from '../../db/spirit-points';
import { generatePackContents } from '../../engine/packs';
import { checkAchievements } from '../../engine/achievements';
import { buildRevealedMessage, buildClaimedMessage } from '../messages/packs';
import { PackItem, PackType } from '../../types';

/** In-memory state for packs being opened (keyed by packId) */
interface PackOpenState {
  packId: number;
  packType: PackType;
  userId: string;
  items: PackItem[];
  revealedIndices: Set<number>;
}

const openStates = new Map<number, PackOpenState>();

export function getOrCreatePackState(packId: number, packType: PackType, userId: string): PackOpenState {
  const existing = openStates.get(packId);
  if (existing) return existing;

  const items = generatePackContents(packType, userId);
  const state: PackOpenState = {
    packId,
    packType,
    userId,
    items,
    revealedIndices: new Set(),
  };
  openStates.set(packId, state);
  return state;
}

export function registerActionListeners(app: App): void {
  // Handle card reveal buttons (pack_reveal_0, pack_reveal_1, pack_reveal_2)
  app.action(/^pack_reveal_\d+$/, async ({ action, ack, respond }) => {
    await ack();

    if (action.type !== 'button' || !action.value) return;
    const { packId, index } = JSON.parse(action.value);

    const pack = getPack(packId);
    if (!pack || pack.opened_at) {
      await respond({ text: ':ghost: _This pack has already been opened._', replace_original: false });
      return;
    }

    const state = openStates.get(packId);
    if (!state) {
      await respond({ text: ':ghost: _Pack state lost. Try `/haunt-open` again._', replace_original: false });
      return;
    }

    state.revealedIndices.add(index);

    const message = buildRevealedMessage(packId, state.packType, state.items, state.revealedIndices);
    await respond({
      text: message.text,
      blocks: message.blocks as never[],
      replace_original: true,
    });
  });

  // Handle card claim buttons (pack_claim_0, pack_claim_1, pack_claim_2)
  app.action(/^pack_claim_\d+$/, async ({ action, ack, respond }) => {
    await ack();

    if (action.type !== 'button' || !action.value) return;
    const { packId, index } = JSON.parse(action.value);

    const pack = getPack(packId);
    if (!pack || pack.opened_at) {
      await respond({ text: ':ghost: _This pack has already been opened._', replace_original: false });
      return;
    }

    const state = openStates.get(packId);
    if (!state) {
      await respond({ text: ':ghost: _Pack state lost. Try `/haunt-open` again._', replace_original: false });
      return;
    }

    const chosenItem = state.items[index];
    if (!chosenItem) {
      await respond({ text: ':ghost: _Invalid card selection._', replace_original: false });
      return;
    }

    const userId = state.userId;

    // Add to collection
    if (chosenItem.type === 'tarot') {
      addTarotToCollection(userId, chosenItem.name);
    } else {
      addRune(userId, chosenItem.name);
    }

    // Mark pack as opened
    openPack(packId, JSON.stringify(state.items), chosenItem.name);
    incrementStat(userId, 'packs_opened');

    // Show final claimed state
    const message = buildClaimedMessage(state.packType, state.items, index);
    await respond({
      text: message.text,
      blocks: message.blocks as never[],
      replace_original: true,
    });

    // Check collection-based achievements
    const achievementResult = checkAchievements(userId, 'pack_opened');
    if (achievementResult.announcements.length > 0) {
      for (const msg of achievementResult.announcements) {
        await respond({ text: msg, replace_original: false });
      }
    }

    // Clean up state
    openStates.delete(packId);
  });
}
