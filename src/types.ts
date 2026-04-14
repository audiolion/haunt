export interface Haunting {
  id: number;
  target_user: string;
  invoker_user: string;
  pr_url: string;
  pr_owner: string;
  pr_repo: string;
  pr_number: number;
  channel_id: string;
  created_at: string;
  resolved_at: string | null;
  resolved_by: 'github_review' | 'manual_banish' | null;
}

export interface EscalationTier {
  tier: number;
  name: string;
  emoji: string;
}

export interface HauntingContext {
  target: string;
  invoker: string;
  pr_url: string;
  pr_number: number;
  tier_name: string;
  tier_emoji: string;
  elapsed: string;
}

export interface ParsedPR {
  owner: string;
  repo: string;
  number: number;
}

export type ResolvedBy = 'github_review' | 'manual_banish';
