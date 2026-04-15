/**
 * Tarot card definitions for the Haunt bot.
 *
 * Cards are now obtained exclusively through booster packs.
 * This file defines the deck and provides helpers for display.
 * Image URLs are managed in src/assets.ts — the `image` field here
 * is kept for backward compatibility but assets.ts is the source of truth.
 */

export interface TarotCard {
  numeral: string;
  name: string;
  image: string;
  readings: string[];
}

export const DECK: TarotCard[] = [
  {
    numeral: 'XIII',
    name: 'DEATH',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-death.png',
    readings: [
      'The PR that refuses to die. {pr_number} lingers in the space between merged and abandoned. Only your review can grant it peace, {target}.',
      'An ending is required before a new beginning. {target}, let {pr_number} pass on. It has waited *{elapsed}*.',
      'Death comes not as destruction, but transformation. Review {pr_number}, {target}, and let the code be reborn.',
    ],
  },
  {
    numeral: 'XVI',
    name: 'THE TOWER',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-tower.png',
    readings: [
      'The Tower crumbles. A codebase left unreviewed decays from within. {pr_number} has waited *{elapsed}*, {target}. The collapse approaches.',
      'Lightning strikes the tower of technical debt. {target}, only your review of {pr_number} can prevent the fall.',
      'Built on unstable foundations. The Tower warns: {pr_number} cannot wait forever. *{elapsed}* of neglect, {target}.',
    ],
  },
  {
    numeral: 'XII',
    name: 'THE HANGED MAN',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-hanged-man.png',
    readings: [
      'Suspended in limbo. {pr_number} hangs between worlds, {target}. *{elapsed}* of waiting. A new perspective is needed: yours.',
      '{target}, the Hanged Man sees the world differently. Perhaps review {pr_number} and gain enlightenment. Or just, you know, approve it.',
      'Patience has its limits. The Hanged Man has been dangling for *{elapsed}*. {target}, cut them down. Review {pr_number}.',
    ],
  },
  {
    numeral: 'XV',
    name: 'THE DEVIL',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-devil.png',
    readings: [
      'You are bound, {target}. Chained to {pr_number} by your own neglect. The Devil grins. *{elapsed}* in bondage.',
      'The Devil whispers: "Ignore it a little longer..." Do not listen, {target}. Break free. Review {pr_number}.',
      'Temptation to procrastinate. The Devil holds {target} captive. {pr_number} is the key to your chains. *{elapsed}*.',
    ],
  },
  {
    numeral: 'X',
    name: 'WHEEL OF FORTUNE',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-wheel-of-fortune.png',
    readings: [
      'The wheel turns, {target}. Today you are the reviewer; tomorrow, the reviewed. {pr_number} awaits. *{elapsed}*.',
      'Fortune favors the bold. Be bold, {target}. Review {pr_number}. The wheel has been spinning for *{elapsed}*.',
      'What goes around comes around. {target}, remember this when you need a review. {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'XVIII',
    name: 'THE MOON',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-moon.png',
    readings: [
      'Illusions cloud your judgment, {target}. You think {pr_number} can wait. The Moon reveals the truth: *{elapsed}* have passed.',
      'Hidden dangers lurk in unreviewed code. The Moon illuminates {pr_number}, {target}. Look closer. *{elapsed}*.',
      'The path is unclear, but the destination is certain: {pr_number} needs review. {target}, the Moon has guided you here. *{elapsed}*.',
    ],
  },
  {
    numeral: 'XI',
    name: 'JUSTICE',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-justice.png',
    readings: [
      'The scales tip. {target}, *{elapsed}* of imbalance. Justice demands you review {pr_number}. Restore equilibrium.',
      'Justice is blind, but she can read diffs. {target}, the verdict is clear: review {pr_number}. *{elapsed}* of deliberation is enough.',
      'Every action has consequences. Inaction too. {target}, Justice weighs your silence on {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'IX',
    name: 'THE HERMIT',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-hermit.png',
    readings: [
      'The Hermit retreats from responsibility. But {pr_number} follows you into solitude, {target}. *{elapsed}*.',
      'Seek the wisdom within, {target}. The Hermit\'s lantern reveals {pr_number} waiting in the darkness. *{elapsed}*.',
      'You cannot hide on this mountain forever, {target}. The Hermit must descend and review {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'IV',
    name: 'THE EMPEROR',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-emperor.png',
    readings: [
      'The Emperor commands order. {target}, your domain is chaos until {pr_number} is reviewed. *{elapsed}* of disorder.',
      'Authority demands responsibility. {target}, the Emperor decrees: review {pr_number}. *{elapsed}* is long enough.',
      'A ruler who ignores their duties loses their throne. {target}, {pr_number} waits for your judgment. *{elapsed}*.',
    ],
  },
  {
    numeral: '0',
    name: 'THE FOOL',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-fool.png',
    readings: [
      'The Fool walks blissfully toward the edge. {target}, ignoring {pr_number} for *{elapsed}* is a leap of faith no one asked for.',
      'Innocence or ignorance? The Fool doesn\'t know {pr_number} exists. But you do, {target}. *{elapsed}*.',
      'A journey of a thousand reviews begins with a single click. {target}, don\'t be the Fool. {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'VII',
    name: 'THE CHARIOT',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-chariot.png',
    readings: [
      'Victory is within reach, {target}. Seize the reins. Review {pr_number} and ride triumphant. *{elapsed}* on the battlefield.',
      'The Chariot charges forward. Will you lead or be trampled, {target}? {pr_number} waits for *{elapsed}*.',
      'Willpower and determination. The Chariot demands you act, {target}. {pr_number}. *{elapsed}*. Move.',
    ],
  },
  {
    numeral: 'XVII',
    name: 'THE STAR',
    image: 'https://raw.githubusercontent.com/audiolion/haunt/main/assets/tarot-star.png',
    readings: [
      'Hope fades like a dying star. {target}, {pr_number} once shone bright. *{elapsed}* in darkness. Renew it with your review.',
      'The Star promises renewal. {target}, be the light. Review {pr_number} and restore hope. *{elapsed}* of waiting.',
      'Under the Star\'s light, all is revealed. {target}, the truth: {pr_number} needs you. *{elapsed}*.',
    ],
  },
];

export const DECK_SIZE = DECK.length;

/** All tarot card names */
export const TAROT_CARD_NAMES = DECK.map((c) => c.name);

/** Look up a card by name */
export function getCard(name: string): TarotCard | undefined {
  return DECK.find((c) => c.name === name);
}
