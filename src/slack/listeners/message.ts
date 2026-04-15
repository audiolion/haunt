import { App } from '@slack/bolt';
import { getActiveHauntingsForUser, recordReply, resolveHaunting } from '../../db/hauntings';
import { getTier, formatElapsed } from '../../engine/escalation';
import { shouldReply } from '../../engine/ratelimit';
import { pickRandom, formatMessage } from '../messages/formatter';
import { WHISPER_MESSAGES, SPECTER_MESSAGES, POLTERGEIST_MESSAGES, BANSHEE_MESSAGES } from '../messages/pools';
import { CURSE_LIFTED_GITHUB } from '../messages/announcements';
import { isGitHubConfigured, getPRStatus, isPRResolved } from '../../github/client';
import { HauntingContext, Haunting } from '../../types';
import { config } from '../../config';
import { awardSP, SP } from '../../engine/spirit-points';
import { PACK_NAMES } from '../messages/packs-notify';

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
            // PR is done -- lift the curse and award SP
            resolveHaunting(haunting.id, 'github_review');
            const ctx = buildContext(haunting);
            const announcement = formatMessage(pickRandom(CURSE_LIFTED_GITHUB), ctx);
            await client.chat.postMessage({
              channel: haunting.channel_id,
              text: announcement,
            });

            // Award resolution SP (speed bonuses handled in handler/resolution path)
            const result = awardSP(haunting.target_user, SP.HAUNTING_RESOLVED, 'haunting_resolved', haunting.id);

            // Notify about packs earned
            for (const pack of result.packsEarned) {
              await client.chat.postMessage({
                channel: event.channel,
                text: `:package: *A ${PACK_NAMES[pack.type]} materializes in the void.* Type \`/haunt-open\` to unseal it.`,
              });
            }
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

        // All replies are tier-based spooky messages
        const pool = TIER_POOLS[tier.tier as keyof typeof TIER_POOLS];
        const template = pickRandom(pool);
        const message = formatMessage(template, ctx);
        await say({
          text: `${tier.emoji} ${message}`,
          thread_ts: event.ts,
        });

        recordReply(haunting.id, event.channel);
        repliesSent++;

        // Award SP trickle for each haunting reply
        const spResult = awardSP(haunting.target_user, SP.HAUNTING_REPLY, 'haunting_reply', haunting.id);
        for (const pack of spResult.packsEarned) {
          await client.chat.postMessage({
            channel: event.channel,
            text: `:package: *A ${PACK_NAMES[pack.type]} materializes in the void.* Type \`/haunt-open\` to unseal it.`,
          });
        }
      }
    } catch (error) {
      console.error('[haunt] Error handling message:', error);
    }
  });
}
