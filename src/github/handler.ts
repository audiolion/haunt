import { WebClient } from '@slack/web-api';
import { resolveHauntingsByPR } from '../db/hauntings';
import { formatElapsed, getTier } from '../engine/escalation';
import { pickRandom, formatMessage } from '../slack/messages/formatter';
import { CURSE_LIFTED_GITHUB } from '../slack/messages/announcements';
import { HauntingContext, Haunting } from '../types';
import { awardSP, SP } from '../engine/spirit-points';
import { incrementStat } from '../db/spirit-points';
import { PACK_NAMES } from '../slack/messages/packs-notify';
import { checkAchievements } from '../engine/achievements';

function computeDurationMinutes(createdAt: string): number {
  const created = new Date(createdAt + 'Z').getTime();
  return Math.floor((Date.now() - created) / (1000 * 60));
}

export async function handleWebhookEvent(
  event: string,
  payload: Record<string, unknown>,
  slackClient: WebClient
): Promise<void> {
  if (event === 'pull_request_review' && (payload as { action: string }).action === 'submitted') {
    await handlePRReview(payload, slackClient);
  } else if (event === 'pull_request') {
    const action = (payload as { action: string }).action;
    if (action === 'closed') {
      await handlePRClosed(payload, slackClient);
    }
  }
}

async function handlePRReview(payload: Record<string, unknown>, slackClient: WebClient): Promise<void> {
  const pr = (payload as { pull_request: { number: number } }).pull_request;
  const repo = (payload as { repository: { owner: { login: string }; name: string } }).repository;

  const owner = repo.owner.login;
  const repoName = repo.name;
  const prNumber = pr.number;

  const resolved = resolveHauntingsByPR(owner, repoName, prNumber, 'github_review');
  await announceResolutions(resolved, slackClient);
}

async function handlePRClosed(payload: Record<string, unknown>, slackClient: WebClient): Promise<void> {
  const pr = (payload as { pull_request: { number: number } }).pull_request;
  const repo = (payload as { repository: { owner: { login: string }; name: string } }).repository;

  const owner = repo.owner.login;
  const repoName = repo.name;
  const prNumber = pr.number;

  const resolved = resolveHauntingsByPR(owner, repoName, prNumber, 'github_review');
  await announceResolutions(resolved, slackClient);
}

async function announceResolutions(
  resolved: Haunting[],
  slackClient: WebClient
): Promise<void> {
  for (const haunting of resolved) {
    const durationMinutes = computeDurationMinutes(haunting.created_at);
    const tier = getTier(haunting.created_at);

    const ctx: HauntingContext = {
      target: haunting.target_user,
      invoker: haunting.invoker_user,
      pr_url: haunting.pr_url,
      pr_number: haunting.pr_number,
      tier_name: tier.name,
      tier_emoji: tier.emoji,
      elapsed: formatElapsed(haunting.created_at),
    };

    // Pick announcement template — speed-specific or generic
    let announcement: string;
    if (durationMinutes < 30) {
      announcement = formatMessage(
        ':zap: *SPEED EXORCISM!* {target} banished the curse of {pr_number} in {elapsed}! The spirits barely materialized.',
        ctx
      );
    } else if (durationMinutes < 60) {
      announcement = formatMessage(
        ':dash: *Swift banishment!* {target} broke free from {pr_number} in {elapsed}.',
        ctx
      );
    } else if (durationMinutes < 240) {
      announcement = formatMessage(
        ':wind_blowing_face: *Quick escape.* {target} slipped away from {pr_number} before the Specter could form.',
        ctx
      );
    } else {
      announcement = formatMessage(pickRandom(CURSE_LIFTED_GITHUB), ctx);
    }

    // Award SP for resolution
    let spTotal = SP.HAUNTING_RESOLVED;
    const spReasons: string[] = ['haunting resolved'];

    // Speed bonuses (best tier wins, not cumulative)
    if (durationMinutes < 30) {
      spTotal += SP.SPEED_UNDER_30_MIN;
      spReasons.push('speed exorcism (<30m)');
      incrementStat(haunting.target_user, 'fast_reviews');
    } else if (durationMinutes < 240) {
      spTotal += SP.SPEED_UNDER_4H;
      spReasons.push('quick escape (<4h)');
      incrementStat(haunting.target_user, 'fast_reviews');
    }

    // Banshee survivor bonus
    if (tier.tier === 4) {
      spTotal += SP.SURVIVED_BANSHEE;
      spReasons.push('survived Banshee');
    }

    incrementStat(haunting.target_user, 'hauntings_resolved');

    const spResult = awardSP(
      haunting.target_user,
      spTotal,
      spReasons.join(', '),
      haunting.id
    );

    // Award invoker SP
    awardSP(haunting.invoker_user, SP.INVOKER_RESOLVED, 'haunting you cast was resolved', haunting.id);

    // Check achievements
    const achievementResult = checkAchievements(haunting.target_user, 'haunting_resolved', {
      durationMinutes,
      tier: tier.tier,
    });

    // Build SP notification line
    const spLine = `\n:sparkles: _+${spTotal} SP_ ${spReasons.length > 1 ? `(${spReasons.slice(1).join(', ')})` : ''}`;

    try {
      await slackClient.chat.postMessage({
        channel: haunting.channel_id,
        text: announcement + spLine,
      });

      // Notify about packs earned
      for (const pack of spResult.packsEarned) {
        await slackClient.chat.postMessage({
          channel: haunting.channel_id,
          text: `:package: *A ${PACK_NAMES[pack.type]} materializes in the void.* <@${haunting.target_user}>, type \`/haunt-open\` to unseal it.`,
        });
      }

      // Announce achievement unlocks
      for (const msg of achievementResult.announcements) {
        await slackClient.chat.postMessage({
          channel: haunting.channel_id,
          text: msg,
        });
      }
    } catch (err) {
      console.error(`[haunt] Failed to announce resolution in channel ${haunting.channel_id}:`, err);
    }
  }
}
