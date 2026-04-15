import { getRelicForAchievement, formatRelicDisplay } from './relics';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  target: number;
  hasRelic: boolean;
}

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: 'first_blood', name: 'First Blood', description: 'Get haunted for the first time', target: 1, hasRelic: false },
  { id: 'the_penitent', name: 'The Penitent', description: 'Resolve a haunting via review', target: 1, hasRelic: false },
  { id: 'quicksilver', name: 'Quicksilver', description: 'Resolve a haunting in under 30 minutes', target: 1, hasRelic: true },
  { id: 'early_riser', name: 'Early Riser', description: 'Resolve 5 hauntings before Specter tier', target: 5, hasRelic: true },
  { id: 'scream_survivor', name: 'Scream Survivor', description: 'Reach Banshee tier', target: 1, hasRelic: true },
  { id: 'fortunes_fool', name: "Fortune's Fool", description: 'Collect all 12 tarot cards', target: 12, hasRelic: true },
  { id: 'frequent_flyer', name: 'Frequent Flyer', description: 'Be haunted 10 times', target: 10, hasRelic: true },
  { id: 'bone_collector', name: 'Bone Collector', description: 'Resolve 3 hauntings by reviewing', target: 3, hasRelic: true },
  { id: 'the_unbothered', name: 'The Unbothered', description: 'Go 30 days without being haunted', target: 30, hasRelic: true },
  { id: 'runic_scholar', name: 'Runic Scholar', description: 'Collect all 8 runes', target: 8, hasRelic: true },
  { id: 'summoner', name: 'Summoner', description: 'Cast your first haunting', target: 1, hasRelic: false },
  { id: 'plague_bringer', name: 'Plague Bringer', description: 'Cast 10 hauntings', target: 10, hasRelic: true },
  { id: 'the_lich', name: 'The Lich', description: 'Earn all other relics', target: 9, hasRelic: true },
];

/** Look up an achievement definition by ID */
export function getAchievementDef(id: string): AchievementDef | undefined {
  return ACHIEVEMENT_DEFS.find((a) => a.id === id);
}

/** Format an achievement unlock announcement for Slack */
export function formatAchievementUnlock(achievementId: string): string {
  const def = getAchievementDef(achievementId);
  if (!def) return '';

  const lines = [
    `:trophy: *Achievement Unlocked: ${def.name}*`,
    `_${def.description}_`,
  ];

  const relic = getRelicForAchievement(achievementId);
  if (relic) {
    lines.push('');
    lines.push(`:gift: *Relic earned:* ${formatRelicDisplay(relic)}`);
  }

  return lines.join('\n');
}
