/**
 * Centralized asset map for all collectible items.
 *
 * Each item has a `placeholder` (emoji/text for Slack mrkdwn) and an `image`
 * (URL for Block Kit image blocks). Pack assets support multiple variants
 * that are chosen at random.
 */

import { pickRandom } from './slack/messages/formatter';

const BASE_URL = 'https://raw.githubusercontent.com/audiolion/haunt/main/assets';

export interface Asset {
  placeholder: string;
  image: string | null;
}

export const CARD_BACK_IMAGE = `${BASE_URL}/card-back.png`;

export const TAROT_ASSETS: Record<string, Asset> = {
  'DEATH': { placeholder: ':skull_and_crossbones:', image: `${BASE_URL}/tarot-death.png` },
  'THE TOWER': { placeholder: ':european_castle:', image: `${BASE_URL}/tarot-tower.png` },
  'THE HANGED MAN': { placeholder: ':knot:', image: `${BASE_URL}/tarot-hanged-man.png` },
  'THE DEVIL': { placeholder: ':smiling_imp:', image: `${BASE_URL}/tarot-devil.png` },
  'WHEEL OF FORTUNE': { placeholder: ':ferris_wheel:', image: `${BASE_URL}/tarot-wheel-of-fortune.png` },
  'THE MOON': { placeholder: ':crescent_moon:', image: `${BASE_URL}/tarot-moon.png` },
  'JUSTICE': { placeholder: ':scales:', image: `${BASE_URL}/tarot-justice.png` },
  'THE HERMIT': { placeholder: ':candle:', image: `${BASE_URL}/tarot-hermit.png` },
  'THE EMPEROR': { placeholder: ':crown:', image: `${BASE_URL}/tarot-emperor.png` },
  'THE FOOL': { placeholder: ':clown_face:', image: `${BASE_URL}/tarot-fool.png` },
  'THE CHARIOT': { placeholder: ':horse_racing:', image: `${BASE_URL}/tarot-chariot.png` },
  'THE STAR': { placeholder: ':star2:', image: `${BASE_URL}/tarot-star.png` },
};

export const RUNE_ASSETS: Record<string, Asset> = {
  'Algiz': { placeholder: 'ᛉ', image: `${BASE_URL}/rune-algiz.png` },
  'Kenaz': { placeholder: 'ᚲ', image: `${BASE_URL}/rune-kenaz.png` },
  'Raido': { placeholder: 'ᚱ', image: `${BASE_URL}/rune-raido.png` },
  'Thurisaz': { placeholder: 'ᚦ', image: `${BASE_URL}/rune-thurisaz.png` },
  'Ansuz': { placeholder: 'ᚨ', image: `${BASE_URL}/rune-ansuz.png` },
  'Gebo': { placeholder: 'ᚷ', image: `${BASE_URL}/rune-gebo.png` },
  'Wunjo': { placeholder: 'ᚹ', image: `${BASE_URL}/rune-wunjo.png` },
  'Hagalaz': { placeholder: 'ᚺ', image: `${BASE_URL}/rune-hagalaz.png` },
};

export const RELIC_ASSETS: Record<string, Asset> = {
  'The Crimson Hourglass': { placeholder: ':hourglass:', image: `${BASE_URL}/relic-crimson-hourglass.png` },
  'The Quicksilver Quill': { placeholder: ':feather:', image: `${BASE_URL}/relic-quicksilver-quill.png` },
  'The Iron Lantern': { placeholder: ':lantern:', image: `${BASE_URL}/relic-iron-lantern.png` },
  'The Obsidian Mirror': { placeholder: ':mirror:', image: `${BASE_URL}/relic-obsidian-mirror.png` },
  'The Hollow Crown': { placeholder: ':crown:', image: `${BASE_URL}/relic-hollow-crown.png` },
  'The Bone Key': { placeholder: ':old_key:', image: `${BASE_URL}/relic-bone-key.png` },
  'The Sigil of Warding': { placeholder: ':shield:', image: `${BASE_URL}/relic-sigil-of-warding.png` },
  "The Plague Doctor's Mask": { placeholder: ':face_with_medical_mask:', image: `${BASE_URL}/relic-plague-doctors-mask.png` },
  'The Void Compass': { placeholder: ':compass:', image: `${BASE_URL}/relic-void-compass.png` },
  "The Lich's Grimoire": { placeholder: ':closed_book:', image: `${BASE_URL}/relic-lichs-grimoire.png` },
};

/** Pack assets with multiple art variants per type, chosen at random */
export const PACK_VARIANTS: Record<string, { placeholder: string; images: string[] }> = {
  'spectral': {
    placeholder: ':package:',
    images: [
      `${BASE_URL}/spectral-the-seance.png`,
      `${BASE_URL}/spectral-the-crypt.png`,
      `${BASE_URL}/spectral-the-haunted-lantern.png`,
    ],
  },
  'arcana': {
    placeholder: ':crystal_ball:',
    images: [
      `${BASE_URL}/arcana-the-crystal-ball.png`,
      `${BASE_URL}/arcana-the-celestial-tome.png`,
      `${BASE_URL}/arcana-the-astrolabe.png`,
    ],
  },
  'relic': {
    placeholder: ':gift:',
    images: [
      `${BASE_URL}/relic-the-cursed-chest.png`,
      `${BASE_URL}/relic-the-altar.png`,
      `${BASE_URL}/relic-the-volcanic-forge.png`,
    ],
  },
};

/**
 * Get the display representation for an asset.
 * Returns an image URL if available, otherwise the emoji placeholder.
 */
export function getAsset(
  category: 'tarot' | 'rune' | 'relic' | 'pack',
  name: string
): { type: 'image'; url: string; alt: string } | { type: 'emoji'; text: string } {
  if (category === 'pack') {
    const pack = PACK_VARIANTS[name];
    if (!pack) return { type: 'emoji', text: ':grey_question:' };
    if (pack.images.length > 0) return { type: 'image', url: pickRandom(pack.images), alt: `${name} pack` };
    return { type: 'emoji', text: pack.placeholder };
  }

  const maps = { tarot: TAROT_ASSETS, rune: RUNE_ASSETS, relic: RELIC_ASSETS };
  const asset = maps[category]?.[name];
  if (!asset) return { type: 'emoji', text: ':grey_question:' };
  if (asset.image) return { type: 'image', url: asset.image, alt: name };
  return { type: 'emoji', text: asset.placeholder };
}
