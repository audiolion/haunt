import { App } from '@slack/bolt';
import { parsePrUrl } from '../../github/parser';
import { createHaunting } from '../../db/hauntings';
import { pickRandom, formatMessage } from '../messages/formatter';
import { CURSE_CAST_MESSAGES } from '../messages/announcements';
import { HauntingContext } from '../../types';
import { incrementStat, setLastHauntedAt } from '../../db/spirit-points';
import { checkAchievements } from '../../engine/achievements';

// Matches: <@BOT_ID> <@USER_ID> <URL|label> or <@BOT_ID> <@USER_ID> URL
const MENTION_REGEX = /<@(\w+)>\s+<@(\w+)>\s+<?([^|>\s]+)/;

export function registerMentionListener(app: App): void {
  app.event('app_mention', async ({ event, say, context }) => {
    try {
      if (!event.user) return;

      const match = event.text.match(MENTION_REGEX);
      if (!match) {
        await say({
          text: ":ghost: _The spirits are confused._ Usage: `@haunt @person <GitHub PR URL>`",
          thread_ts: event.ts,
        });
        return;
      }

      const [, , targetUser, rawUrl] = match;
      const prUrl = rawUrl.replace(/[>]$/, '');

      // Don't let people haunt the bot
      if (targetUser === context.botUserId) {
        await say({
          text: ":ghost: _You cannot haunt a ghost. I am already dead._",
          thread_ts: event.ts,
        });
        return;
      }

      // Parse the PR URL
      const parsed = parsePrUrl(prUrl);
      if (!parsed) {
        await say({
          text: ":ghost: _The spirits cannot find that realm._ Provide a valid GitHub PR URL (e.g., `https://github.com/owner/repo/pull/123`).",
          thread_ts: event.ts,
        });
        return;
      }

      // Create the haunting
      try {
        const haunting = createHaunting({
          targetUser,
          invokerUser: event.user,
          prUrl: `https://github.com/${parsed.owner}/${parsed.repo}/pull/${parsed.number}`,
          prOwner: parsed.owner,
          prRepo: parsed.repo,
          prNumber: parsed.number,
          channelId: event.channel,
        });

        const ctx: HauntingContext = {
          target: haunting.target_user,
          invoker: haunting.invoker_user,
          pr_url: haunting.pr_url,
          pr_number: haunting.pr_number,
          tier_name: 'Whisper',
          tier_emoji: ':ghost:',
          elapsed: 'moments',
        };

        // Track stats
        incrementStat(haunting.target_user, 'times_haunted');
        setLastHauntedAt(haunting.target_user);
        incrementStat(event.user, 'times_invoked');

        // Check achievements for both target and invoker
        const targetAchievements = checkAchievements(haunting.target_user, 'haunting_created');
        const invokerAchievements = checkAchievements(event.user, 'haunting_created');

        const announcement = formatMessage(pickRandom(CURSE_CAST_MESSAGES), ctx);
        await say({ text: announcement });

        // Announce achievement unlocks
        for (const msg of [...targetAchievements.announcements, ...invokerAchievements.announcements]) {
          await say({ text: msg });
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message.includes('UNIQUE constraint failed')) {
          await say({
            text: ":ghost: _That soul is already haunted by this PR. The curse cannot be doubled... yet._",
            thread_ts: event.ts,
          });
        } else {
          throw err;
        }
      }
    } catch (error) {
      console.error('[haunt] Error handling mention:', error);
    }
  });
}
