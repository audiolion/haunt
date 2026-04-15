import { getAsset } from '../../assets';

export interface RuneDef {
  name: string;
  virtue: string;
  description: string;
}

export const RUNES: RuneDef[] = [
  { name: 'Algiz', virtue: 'Protection', description: 'The shield-rune. Guards against lingering curses.' },
  { name: 'Kenaz', virtue: 'Knowledge', description: 'The torch-rune. Illuminates hidden truths in code.' },
  { name: 'Raido', virtue: 'Journey', description: 'The path-rune. Guides the consistent reviewer forward.' },
  { name: 'Thurisaz', virtue: 'Defense', description: 'The thorn-rune. Wards off bad code with sharp scrutiny.' },
  { name: 'Ansuz', virtue: 'Communication', description: 'The breath-rune. Empowers those who leave meaningful reviews.' },
  { name: 'Gebo', virtue: 'Generosity', description: 'The gift-rune. Honors those who help without being asked.' },
  { name: 'Wunjo', virtue: 'Joy', description: 'The bliss-rune. Rewards the reviewer who brings positivity.' },
  { name: 'Hagalaz', virtue: 'Storm', description: 'The hail-rune. Marks those who tackle the hardest PRs.' },
];

export const RUNE_NAMES = RUNES.map((r) => r.name);
export const RUNE_COUNT = RUNES.length;

export function getRuneDef(name: string): RuneDef | undefined {
  return RUNES.find((r) => r.name === name);
}

const LEVEL_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

/** Format a rune for display in Slack mrkdwn */
export function formatRuneDisplay(runeName: string, level: number): string {
  const def = getRuneDef(runeName);
  if (!def) return runeName;

  const asset = getAsset('rune', runeName);
  const icon = asset.type === 'emoji' ? asset.text : ':sparkle:';
  const numeral = LEVEL_NUMERALS[level - 1] ?? `${level}`;
  return `${icon} *${def.name} ${numeral}* — _${def.virtue}_`;
}
