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
import { DECK_SIZE } from '../messages/tarot';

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

  // /haunt-collection
  app.command('/haunt-collection', async ({ command, ack, respond }) => {
    await ack();

    try {
      const collection = getUserCollection(command.user_id);

      if (collection.length === 0) {
        await respond({
          response_type: 'ephemeral',
          text: ':flower_playing_cards: _Your collection is empty. You have yet to be haunted by the tarot. Lucky you... for now._',
        });
        return;
      }

      const cardNames: Record<string, string> = {
        'DEATH': 'XIII · Death',
        'THE TOWER': 'XVI · The Tower',
        'THE HANGED MAN': 'XII · The Hanged Man',
        'THE DEVIL': 'XV · The Devil',
        'WHEEL OF FORTUNE': 'X · Wheel of Fortune',
        'THE MOON': 'XVIII · The Moon',
        'JUSTICE': 'XI · Justice',
        'THE HERMIT': 'IX · The Hermit',
        'THE EMPEROR': 'IV · The Emperor',
        'THE FOOL': '0 · The Fool',
        'THE CHARIOT': 'VII · The Chariot',
        'THE STAR': 'XVII · The Star',
      };

      const allCards = Object.keys(cardNames);
      const ownedSet = new Set(collection.map((c) => c.card_name));

      const lines = allCards.map((name) => {
        if (ownedSet.has(name)) {
          const entry = collection.find((c) => c.card_name === name)!;
          return `:white_check_mark: *${cardNames[name]}* — drawn ${entry.times_drawn}x`;
        }
        return `:black_square_button: _${cardNames[name]}_ — ???`;
      });

      const filled = '▰'.repeat(collection.length);
      const empty = '▱'.repeat(DECK_SIZE - collection.length);

      await respond({
        response_type: 'ephemeral',
        text: [
          `:flower_playing_cards: *Your Tarot Collection*  ${filled}${empty}  *${collection.length}/${DECK_SIZE}*`,
          '',
          ...lines,
          '',
          collection.length >= DECK_SIZE
            ? ':star2: _You have collected every card. The spirits know you well._'
            : `:ghost: _${DECK_SIZE - collection.length} card${DECK_SIZE - collection.length === 1 ? '' : 's'} remain hidden in the void..._`,
        ].join('\n'),
      });
    } catch (error) {
      console.error('[haunt] Error handling /haunt-collection:', error);
      await respond({
        response_type: 'ephemeral',
        text: ':warning: The deck is scattered. Could not retrieve your collection.',
      });
    }
  });
}
