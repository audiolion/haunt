import { App } from '@slack/bolt';
import { parsePrUrl } from '../../github/parser';
import {
  getActiveHauntingsForUser,
  getAllActiveHauntings,
  resolveHauntingsByPR,
  resolveAllForUser,
  getUserCollection,
} from '../../db/hauntings';
import { getTier, formatElapsed } from '../../engine/escalation';
import { pickRandom, formatMessage } from '../messages/formatter';
import { CURSE_LIFTED_MANUAL } from '../messages/announcements';
import { HauntingContext } from '../../types';
import { DECK_SIZE, DECK } from '../messages/tarot';
import { getUnopenedPacks, getPack, getUnopenedPacksByType } from '../../db/packs';
import { getOrCreatePackState } from './actions';
import { buildPackOpenMessage } from '../messages/packs';
import { PACK_NAMES } from '../messages/packs-notify';
import { getRuneCollection, getRelicCollection } from '../../db/collections';
import { getUserStats } from '../../db/spirit-points';
import { getAllAchievements } from '../../db/achievements';
import { RUNES, RUNE_COUNT, formatRuneDisplay } from '../messages/runes';
import { RELICS, formatRelicDisplay } from '../messages/relics';
import { ACHIEVEMENT_DEFS, getAchievementDef } from '../messages/achievements';
import { RUNE_MAX_LEVEL } from '../../db/collections';
import { getAsset } from '../../assets';

export function registerCommands(app: App): void {
  // /haunt-banish [PR_URL | all]
  app.command('/haunt-banish', async ({ command, ack, respond, client }) => {
    await ack();

    const arg = command.text.trim();

    if (!arg) {
      await respond({
        response_type: 'ephemeral',
        text: ':ghost: Usage: `/haunt-banish <PR_URL>` to lift a specific curse, or `/haunt-banish all` to lift all curses on you.',
      });
      return;
    }

    try {
      if (arg.toLowerCase() === 'all') {
        const resolved = resolveAllForUser(command.user_id, 'manual_banish');
        if (resolved.length === 0) {
          await respond({
            response_type: 'ephemeral',
            text: ':ghost: _No active curses found on your soul. You are... free. For now._',
          });
          return;
        }

        for (const haunting of resolved) {
          const ctx: HauntingContext = {
            target: haunting.target_user,
            invoker: haunting.invoker_user,
            pr_url: haunting.pr_url,
            pr_number: haunting.pr_number,
            tier_name: '',
            tier_emoji: '',
            elapsed: formatElapsed(haunting.created_at),
          };
          const announcement = formatMessage(pickRandom(CURSE_LIFTED_MANUAL), ctx);
          await client.chat.postMessage({
            channel: haunting.channel_id,
            text: announcement,
          });
        }

        await respond({
          response_type: 'ephemeral',
          text: `:dizzy: ${resolved.length} curse${resolved.length === 1 ? '' : 's'} banished. The spirits scream as they retreat.`,
        });
        return;
      }

      // Treat argument as a PR URL
      const parsed = parsePrUrl(arg);
      if (!parsed) {
        await respond({
          response_type: 'ephemeral',
          text: ':ghost: _The spirits cannot parse that URL._ Provide a valid GitHub PR URL or `all`.',
        });
        return;
      }

      const resolved = resolveHauntingsByPR(parsed.owner, parsed.repo, parsed.number, 'manual_banish');
      if (resolved.length === 0) {
        await respond({
          response_type: 'ephemeral',
          text: ':ghost: _No active curses found for that PR. The shadows are empty._',
        });
        return;
      }

      for (const haunting of resolved) {
        const ctx: HauntingContext = {
          target: haunting.target_user,
          invoker: haunting.invoker_user,
          pr_url: haunting.pr_url,
          pr_number: haunting.pr_number,
          tier_name: '',
          tier_emoji: '',
          elapsed: formatElapsed(haunting.created_at),
        };
        const announcement = formatMessage(pickRandom(CURSE_LIFTED_MANUAL), ctx);
        await client.chat.postMessage({
          channel: haunting.channel_id,
          text: announcement,
        });
      }

      await respond({
        response_type: 'ephemeral',
        text: ':dizzy: The exorcism is complete. The curse has been lifted.',
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-banish:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: Something went wrong during the exorcism. The spirits are... confused.',
      });
    }
  });

  // /haunt-status
  app.command('/haunt-status', async ({ command, ack, respond }) => {
    await ack();

    try {
      const hauntings = getAllActiveHauntings();

      if (hauntings.length === 0) {
        await respond({
          response_type: 'ephemeral',
          text: ':ghost: _The spirit realm is quiet. No active hauntings._',
        });
        return;
      }

      const lines = hauntings.map((h) => {
        const tier = getTier(h.created_at);
        const elapsed = formatElapsed(h.created_at);
        return `${tier.emoji} <@${h.target_user}> haunted by <@${h.invoker_user}> for <${h.pr_url}|PR #${h.pr_number}> — *${tier.name}* tier — _${elapsed}_`;
      });

      await respond({
        response_type: 'ephemeral',
        text: `:scroll: *Active Hauntings (${hauntings.length}):*\n\n${lines.join('\n')}`,
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-status:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The crystal ball is cloudy. Could not retrieve haunting status.',
      });
    }
  });

  // /haunt-collection — All three collection types
  app.command('/haunt-collection', async ({ command, ack, respond }) => {
    await ack();

    try {
      const userId = command.user_id;
      const tarotCollection = getUserCollection(userId);
      const runeCollection = getRuneCollection(userId);
      const relicCollection = getRelicCollection(userId);

      const sections: string[] = [];

      // --- Tarot Section ---
      const tarotFilled = '▰'.repeat(tarotCollection.length);
      const tarotEmpty = '▱'.repeat(DECK_SIZE - tarotCollection.length);
      sections.push(`:flower_playing_cards: *Tarot Cards*  ${tarotFilled}${tarotEmpty}  *${tarotCollection.length}/${DECK_SIZE}*`);

      const ownedTarot = new Set(tarotCollection.map((c) => c.card_name));
      for (const card of DECK) {
        if (ownedTarot.has(card.name)) {
          const entry = tarotCollection.find((c) => c.card_name === card.name)!;
          sections.push(`:white_check_mark: *${card.numeral} · ${card.name}* — drawn ${entry.times_drawn}x`);
        } else {
          sections.push(`:black_square_button: _${card.numeral} · ${card.name}_ — ???`);
        }
      }

      sections.push('');

      // --- Rune Section ---
      const runeFilled = '▰'.repeat(runeCollection.length);
      const runeEmpty = '▱'.repeat(RUNE_COUNT - runeCollection.length);
      sections.push(`:sparkle: *Runes*  ${runeFilled}${runeEmpty}  *${runeCollection.length}/${RUNE_COUNT}*`);

      const ownedRunes = new Map(runeCollection.map((r) => [r.rune_name, r]));
      for (const rune of RUNES) {
        const entry = ownedRunes.get(rune.name);
        if (entry) {
          sections.push(`:white_check_mark: ${formatRuneDisplay(rune.name, entry.level)}`);
        } else {
          const asset = getAsset('rune', rune.name);
          const icon = asset.type === 'emoji' ? asset.text : ':grey_question:';
          sections.push(`:black_square_button: _${icon} ${rune.name}_ — ???`);
        }
      }

      sections.push('');

      // --- Relic Section ---
      sections.push(`:trophy: *Relics*  *${relicCollection.length}/${RELICS.length}*`);

      const ownedRelics = new Set(relicCollection.map((r) => r.relic_name));
      for (const relic of RELICS) {
        if (ownedRelics.has(relic.name)) {
          sections.push(`:white_check_mark: ${formatRelicDisplay(relic)}`);
        } else {
          sections.push(`:lock: _${relic.name}_ — ???`);
        }
      }

      await respond({
        response_type: 'ephemeral',
        text: sections.join('\n'),
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-collection:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The deck is scattered. Could not retrieve your collection.',
      });
    }
  });

  // /haunt-open — Open a booster pack
  app.command('/haunt-open', async ({ command, ack, respond }) => {
    await ack();

    try {
      const packs = getUnopenedPacks(command.user_id);

      if (packs.length === 0) {
        await respond({
          response_type: 'ephemeral',
          text: ':package: _No unopened packs. Earn Spirit Points to receive more. The void is patient._',
        });
        return;
      }

      // If only one pack, open it directly
      if (packs.length === 1) {
        const pack = packs[0];
        const state = getOrCreatePackState(pack.id, pack.pack_type, command.user_id);
        const message = buildPackOpenMessage(pack.id, pack.pack_type, state.items);
        await respond({
          response_type: 'ephemeral',
          text: message.text,
          blocks: message.blocks as never[],
        });
        return;
      }

      // Multiple packs — show inventory and let user pick
      const lines = packs.map((p, i) => {
        const name = PACK_NAMES[p.pack_type];
        return `*${i + 1}.* ${name} _(earned ${p.earned_at})_`;
      });

      // Auto-open the first pack (most common UX)
      const firstPack = packs[0];
      const state = getOrCreatePackState(firstPack.id, firstPack.pack_type, command.user_id);
      const message = buildPackOpenMessage(firstPack.id, firstPack.pack_type, state.items);

      await respond({
        response_type: 'ephemeral',
        text: message.text,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `:package: *You have ${packs.length} unopened packs:*\n${lines.join('\n')}\n\n_Opening the first pack..._`,
            },
          },
          ...message.blocks,
        ] as never[],
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-open:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The pack crumbles to dust. Something went wrong.',
      });
    }
  });

  // /haunt-profile — View SP, stats, pack inventory
  app.command('/haunt-profile', async ({ command, ack, respond }) => {
    await ack();

    try {
      const userId = command.user_id;
      const stats = getUserStats(userId);
      const packCounts = getUnopenedPacksByType(userId);
      const tarotCount = getUserCollection(userId).length;
      const runeCount = getRuneCollection(userId).length;
      const relicCount = getRelicCollection(userId).length;

      const totalPacks = packCounts.spectral + packCounts.arcana + packCounts.relic;
      const packLine = totalPacks > 0
        ? [
            packCounts.spectral > 0 ? `${packCounts.spectral}x Spectral` : null,
            packCounts.arcana > 0 ? `${packCounts.arcana}x Arcana` : null,
            packCounts.relic > 0 ? `${packCounts.relic}x Relic` : null,
          ].filter(Boolean).join(', ')
        : '_none_';

      const lines = [
        `:ghost: *Your Haunted Profile*`,
        '',
        `:sparkles: *Spirit Points:* ${stats.total_sp} SP`,
        `:package: *Unopened Packs:* ${packLine}${totalPacks > 0 ? ' — use `/haunt-open`' : ''}`,
        '',
        `*Stats*`,
        `:skull: Times haunted: ${stats.times_haunted}`,
        `:crystal_ball: Hauntings cast: ${stats.times_invoked}`,
        `:white_check_mark: Hauntings resolved: ${stats.hauntings_resolved}`,
        `:zap: Fast reviews (<4h): ${stats.fast_reviews}`,
        '',
        `*Collections*`,
        `:flower_playing_cards: Tarot: ${tarotCount}/${DECK_SIZE}`,
        `:sparkle: Runes: ${runeCount}/${RUNE_COUNT}`,
        `:trophy: Relics: ${relicCount}/${RELICS.length}`,
        '',
        `_Use \`/haunt-collection\` for full details, \`/haunt-achievements\` for progress._`,
      ];

      await respond({
        response_type: 'ephemeral',
        text: lines.join('\n'),
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-profile:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The spirits cannot read your aura right now.',
      });
    }
  });

  // /haunt-achievements — View achievement progress
  app.command('/haunt-achievements', async ({ command, ack, respond }) => {
    await ack();

    try {
      const userId = command.user_id;
      const progress = getAllAchievements(userId);
      const progressMap = new Map(progress.map((a) => [a.achievement, a]));

      const lines: string[] = [':trophy: *Achievements*', ''];

      for (const def of ACHIEVEMENT_DEFS) {
        const entry = progressMap.get(def.id);
        const current = entry?.progress ?? 0;
        const completed = !!entry?.completed_at;

        // Progress bar
        const pctFilled = Math.min(Math.floor((current / def.target) * 10), 10);
        const bar = '▰'.repeat(pctFilled) + '▱'.repeat(10 - pctFilled);

        const status = completed ? ':white_check_mark:' : ':black_square_button:';
        const relicNote = def.hasRelic ? ' :gift:' : '';
        lines.push(`${status} *${def.name}*${relicNote} — _${def.description}_`);
        lines.push(`   ${bar}  ${current}/${def.target}${completed ? '  :star2: COMPLETE' : ''}`);
      }

      lines.push('');
      lines.push('_:gift: = unlocks a relic_');

      await respond({
        response_type: 'ephemeral',
        text: lines.join('\n'),
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-achievements:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The achievement scroll is illegible right now.',
      });
    }
  });
}
