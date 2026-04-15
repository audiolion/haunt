/**
 * Centralized asset map for all collectible items.
 *
 * Each item has a `placeholder` (emoji/text for Slack mrkdwn) and an `image`
 * (URL for Block Kit image blocks). When pixel art is ready, set the `image`
 * field and the rendering helpers will automatically switch to image blocks.
 */

export interface Asset {
  placeholder: string;
  image: string | null;
}

export const TAROT_ASSETS: Record<string, Asset> = {
  'DEATH': { placeholder: ':skull_and_crossbones:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/death.png' },
  'THE TOWER': { placeholder: ':european_castle:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/tower.png' },
  'THE HANGED MAN': { placeholder: ':knot:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/hanged-man.png' },
  'THE DEVIL': { placeholder: ':smiling_imp:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/devil.png' },
  'WHEEL OF FORTUNE': { placeholder: ':ferris_wheel:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/wheel-of-fortune.png' },
  'THE MOON': { placeholder: ':crescent_moon:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/moon.png' },
  'JUSTICE': { placeholder: ':scales:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/justice.png' },
  'THE HERMIT': { placeholder: ':candle:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/hermit.png' },
  'THE EMPEROR': { placeholder: ':crown:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/emperor.png' },
  'THE FOOL': { placeholder: ':clown_face:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/fool.png' },
  'THE CHARIOT': { placeholder: ':horse_racing:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/chariot.png' },
  'THE STAR': { placeholder: ':star2:', image: 'https://raw.githubusercontent.com/audiolion/haunt/main/tarots/star.png' },
};

export const RUNE_ASSETS: Record<string, Asset> = {
  'Algiz': { placeholder: 'ᛉ', image: null },
  'Kenaz': { placeholder: 'ᚲ', image: null },
  'Raido': { placeholder: 'ᚱ', image: null },
  'Thurisaz': { placeholder: 'ᚦ', image: null },
  'Ansuz': { placeholder: 'ᚨ', image: null },
  'Gebo': { placeholder: 'ᚷ', image: null },
  'Wunjo': { placeholder: 'ᚹ', image: null },
  'Hagalaz': { placeholder: 'ᚺ', image: null },
};

export const RELIC_ASSETS: Record<string, Asset> = {
  'The Crimson Hourglass': { placeholder: ':hourglass:', image: null },
  'The Quicksilver Quill': { placeholder: ':feather:', image: null },
  'The Iron Lantern': { placeholder: ':lantern:', image: null },
  'The Obsidian Mirror': { placeholder: ':mirror:', image: null },
  'The Hollow Crown': { placeholder: ':crown:', image: null },
  'The Bone Key': { placeholder: ':old_key:', image: null },
  'The Sigil of Warding': { placeholder: ':shield:', image: null },
  "The Plague Doctor's Mask": { placeholder: ':face_with_medical_mask:', image: null },
  'The Void Compass': { placeholder: ':compass:', image: null },
  "The Lich's Grimoire": { placeholder: ':closed_book:', image: null },
};

export const PACK_ASSETS: Record<string, Asset> = {
  'spectral': { placeholder: ':package:', image: null },
  'arcana': { placeholder: ':crystal_ball:', image: null },
  'relic': { placeholder: ':gift:', image: null },
};

/**
 * Get the display representation for an asset.
 * Returns an image URL if available, otherwise the emoji placeholder.
 */
export function getAsset(
  category: 'tarot' | 'rune' | 'relic' | 'pack',
  name: string
): { type: 'image'; url: string; alt: string } | { type: 'emoji'; text: string } {
  const maps = { tarot: TAROT_ASSETS, rune: RUNE_ASSETS, relic: RELIC_ASSETS, pack: PACK_ASSETS };
  const asset = maps[category]?.[name];
  if (!asset) return { type: 'emoji', text: ':grey_question:' };
  if (asset.image) return { type: 'image', url: asset.image, alt: name };
  return { type: 'emoji', text: asset.placeholder };
}
