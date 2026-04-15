import { getAsset } from '../../assets';

export interface RelicDef {
  name: string;
  achievement: string;
  flavor: string;
}

export const RELICS: RelicDef[] = [
  {
    name: 'The Crimson Hourglass',
    achievement: 'quicksilver',
    flavor: 'Time bends for those who act without hesitation.',
  },
  {
    name: 'The Quicksilver Quill',
    achievement: 'early_riser',
    flavor: 'The fastest pen silences the loudest ghost.',
  },
  {
    name: 'The Iron Lantern',
    achievement: 'scream_survivor',
    flavor: 'It burned through three days of darkness. So did you.',
  },
  {
    name: 'The Obsidian Mirror',
    achievement: 'fortunes_fool',
    flavor: 'Every fate reflected. Every omen witnessed.',
  },
  {
    name: 'The Hollow Crown',
    achievement: 'frequent_flyer',
    flavor: 'Worn smooth by the weight of a hundred unreviewed PRs.',
  },
  {
    name: 'The Bone Key',
    achievement: 'bone_collector',
    flavor: 'Forged from the remains of curses you broke yourself.',
  },
  {
    name: 'The Sigil of Warding',
    achievement: 'the_unbothered',
    flavor: 'The spirits cannot find what the spirits cannot see.',
  },
  {
    name: "The Plague Doctor's Mask",
    achievement: 'plague_bringer',
    flavor: "You don't cure the disease. You ARE the disease.",
  },
  {
    name: 'The Void Compass',
    achievement: 'runic_scholar',
    flavor: 'It points toward knowledge no mortal was meant to hold.',
  },
  {
    name: "The Lich's Grimoire",
    achievement: 'the_lich',
    flavor: 'The final volume. Every curse catalogued. Every spirit named.',
  },
];

/** Look up relic definition by achievement ID */
export function getRelicForAchievement(achievementId: string): RelicDef | undefined {
  return RELICS.find((r) => r.achievement === achievementId);
}

/** Format a relic for display in Slack mrkdwn */
export function formatRelicDisplay(relic: RelicDef): string {
  const asset = getAsset('relic', relic.name);
  const icon = asset.type === 'emoji' ? asset.text : ':trophy:';
  return `${icon} *${relic.name}*\n_${relic.flavor}_`;
}
