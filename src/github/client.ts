import https from 'https';
import { config } from '../config.js';

interface PRStatus {
  state: 'open' | 'closed';
  merged: boolean;
  reviewDecision: 'APPROVED' | 'CHANGES_REQUESTED' | 'REVIEW_REQUIRED' | null;
}

export function isGitHubConfigured(): boolean {
  return !!config.github.token;
}

export async function getPRStatus(owner: string, repo: string, number: number): Promise<PRStatus | null> {
  if (!config.github.token) return null;

  try {
    const data = await graphql<{
      repository: {
        pullRequest: {
          state: string;
          merged: boolean;
          reviewDecision: string | null;
        };
      };
    }>(
      `query($owner: String!, $repo: String!, $number: Int!) {
        repository(owner: $owner, name: $repo) {
          pullRequest(number: $number) {
            state
            merged
            reviewDecision
          }
        }
      }`,
      { owner, repo, number }
    );

    const pr = data.repository.pullRequest;
    return {
      state: pr.state.toLowerCase() as 'open' | 'closed',
      merged: pr.merged,
      reviewDecision: pr.reviewDecision as PRStatus['reviewDecision'],
    };
  } catch (err) {
    console.error(`[haunt] Failed to fetch PR status for ${owner}/${repo}#${number}:`, err);
    return null;
  }
}

export function isPRResolved(status: PRStatus): boolean {
  return status.state === 'closed' || status.merged || status.reviewDecision === 'APPROVED';
}

function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ query, variables });

    const req = https.request(
      {
        hostname: 'api.github.com',
        path: '/graphql',
        method: 'POST',
        headers: {
          'Authorization': `bearer ${config.github.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'haunt-bot',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.errors) {
              reject(new Error(parsed.errors[0].message));
            } else {
              resolve(parsed.data as T);
            }
          } catch (e) {
            reject(e);
          }
        });
      }
    );

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}
