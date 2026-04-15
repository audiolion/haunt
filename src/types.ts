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
  review_duration_minutes: number | null;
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

// --- Spirit Points ---

export interface SPTransaction {
  id: number;
  user_id: string;
  amount: number;
  reason: string;
  haunting_id: number | null;
  created_at: string;
}

export interface UserStats {
  user_id: string;
  total_sp: number;
  packs_earned: number;
  packs_opened: number;
  times_haunted: number;
  times_invoked: number;
  fast_reviews: number;
  hauntings_resolved: number;
  last_haunted_at: string | null;
}

// --- Collections ---

export interface RuneEntry {
  rune_name: string;
  level: number;
  first_seen_at: string;
  last_drawn_at: string;
}

export interface RelicEntry {
  relic_name: string;
  earned_at: string;
  achievement: string;
}

// --- Achievements ---

export interface AchievementProgress {
  user_id: string;
  achievement: string;
  progress: number;
  target: number;
  completed_at: string | null;
}

export type AchievementEvent =
  | 'haunting_created'
  | 'haunting_resolved'
  | 'pack_opened'
  | 'relic_earned';

// --- Booster Packs ---

export type PackType = 'spectral' | 'arcana' | 'relic';

export interface BoosterPack {
  id: number;
  user_id: string;
  pack_type: PackType;
  earned_at: string;
  opened_at: string | null;
  contents: string | null;
  chosen: string | null;
}

export type PackItemType = 'tarot' | 'rune';

export interface PackItem {
  type: PackItemType;
  name: string;
  isNew: boolean;
}

export interface PackContents {
  items: PackItem[];
}
