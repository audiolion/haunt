import { WebClient } from '@slack/web-api';
import { resolveHauntingsByPR } from '../db/hauntings';
import { formatElapsed } from '../engine/escalation';
import { pickRandom, formatMessage } from '../slack/messages/formatter';
import { CURSE_LIFTED_GITHUB } from '../slack/messages/announcements';
import { HauntingContext } from '../types';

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
  resolved: Array<{
    target_user: string;
    invoker_user: string;
    pr_url: string;
    pr_number: number;
    channel_id: string;
    created_at: string;
  }>,
  slackClient: WebClient
): Promise<void> {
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

    const announcement = formatMessage(pickRandom(CURSE_LIFTED_GITHUB), ctx);

    try {
      await slackClient.chat.postMessage({
        channel: haunting.channel_id,
        text: announcement,
      });
    } catch (err) {
      console.error(`[haunt] Failed to announce resolution in channel ${haunting.channel_id}:`, err);
    }
  }
}
