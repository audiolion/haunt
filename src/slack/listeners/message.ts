import { App } from '@slack/bolt';
import { getActiveHauntingsForUser, recordReply, resolveHaunting } from '../../db/hauntings';
import { getTier, formatElapsed } from '../../engine/escalation';
import { shouldReply } from '../../engine/ratelimit';
import { pickRandom, formatMessage } from '../messages/formatter';
import { WHISPER_MESSAGES, SPECTER_MESSAGES, POLTERGEIST_MESSAGES, BANSHEE_MESSAGES } from '../messages/pools';
import { CURSE_LIFTED_GITHUB } from '../messages/announcements';
import { drawTarotCard } from '../messages/tarot';
import { isGitHubConfigured, getPRStatus, isPRResolved } from '../../github/client';
import { HauntingContext, Haunting } from '../../types';
import { config } from '../../config';

const TIER_POOLS = {
  1: WHISPER_MESSAGES,
  2: SPECTER_MESSAGES,
  3: POLTERGEIST_MESSAGES,
  4: BANSHEE_MESSAGES,
} as const;

function buildContext(haunting: Haunting): HauntingContext {
  return {
    target: haunting.target_user,
    invoker: haunting.invoker_user,
    pr_url: haunting.pr_url,
    pr_number: haunting.pr_number,
    tier_name: '',
    tier_emoji: '',
    elapsed: formatElapsed(haunting.created_at),
  };
}

export function registerMessageListener(app: App): void {
  app.event('message', async ({ event, say, client, context }) => {
    try {
      // Only handle normal user messages
      if (!('user' in event) || !event.user) return;
      if ('subtype' in event && event.subtype) return;
      if ('bot_id' in event) return;

      // Don't haunt the bot itself
      if (event.user === context.botUserId) return;

      // Check if this user is haunted
      const hauntings = getActiveHauntingsForUser(event.user);
      if (hauntings.length === 0) return;

      let repliesSent = 0;

      for (const haunting of hauntings) {
        if (repliesSent >= config.maxRepliesPerMessage) break;

        // Check GitHub PR status before haunting
        if (isGitHubConfigured()) {
          const status = await getPRStatus(haunting.pr_owner, haunting.pr_repo, haunting.pr_number);
          if (status && isPRResolved(status)) {
            // PR is done -- lift the curse silently
            resolveHaunting(haunting.id, 'github_review');
            const ctx = buildContext(haunting);
            const announcement = formatMessage(pickRandom(CURSE_LIFTED_GITHUB), ctx);
            await client.chat.postMessage({
              channel: haunting.channel_id,
              text: announcement,
            });
            continue;
          }
        }

        const tier = getTier(haunting.created_at);

        if (!shouldReply(haunting.id, event.channel, tier.tier)) continue;

        const ctx: HauntingContext = {
          ...buildContext(haunting),
          tier_name: tier.name,
          tier_emoji: tier.emoji,
        };

        // 60% chance of a tarot reading instead of a regular message
        if (Math.random() < 0.6) {
          const draw = drawTarotCard(ctx, haunting.id, haunting.target_user);
          await say({
            text: draw.text,
            blocks: draw.blocks as never[],
            thread_ts: event.ts,
          });

          // Full deck collected -- post a dramatic channel event
          if (draw.isFullDeck) {
            await client.chat.postMessage({
              channel: haunting.channel_id,
              text: [
                `:rotating_light: :flower_playing_cards: *THE DECK IS COMPLETE* :flower_playing_cards: :rotating_light:`,
                ``,
                `<@${haunting.target_user}> has collected all 12 tarot cards while ignoring <${haunting.pr_url}|PR #${haunting.pr_number}>.`,
                ``,
                `_The full Major Arcana has been revealed. The spirits have spoken with every voice they have. The curse reaches its final form._`,
                ``,
                `*${formatElapsed(haunting.created_at)}* of haunting. Every card drawn. Every omen ignored. This is beyond a haunting now — this is *legend*.`,
              ].join('\n'),
            });
          }
        } else {
          const pool = TIER_POOLS[tier.tier as keyof typeof TIER_POOLS];
          const template = pickRandom(pool);
          const message = formatMessage(template, ctx);
          await say({
            text: `${tier.emoji} ${message}`,
            thread_ts: event.ts,
          });
        }

        recordReply(haunting.id, event.channel);
        repliesSent++;
      }
    } catch (error) {
      console.error('[haunt] Error handling message:', error);
    }
  });
}
