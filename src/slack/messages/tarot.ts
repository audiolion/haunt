import { HauntingContext } from '../../types.js';
import { formatMessage, pickRandom } from './formatter.js';
import { getDrawnCards, recordDraw, getUserCollection } from '../../db/hauntings.js';

interface TarotCard {
  numeral: string;
  name: string;
  image: string;
  readings: string[];
}

const DECK: TarotCard[] = [
  {
    numeral: 'XIII',
    name: 'DEATH',
    image: 'https://github.com/user-attachments/assets/f3f2f299-28f9-4ce2-a832-53dbb539c2e5',
    readings: [
      'The PR that refuses to die. {pr_number} lingers in the space between merged and abandoned. Only your review can grant it peace, {target}.',
      'An ending is required before a new beginning. {target}, let {pr_number} pass on. It has waited *{elapsed}*.',
      'Death comes not as destruction, but transformation. Review {pr_number}, {target}, and let the code be reborn.',
    ],
  },
  {
    numeral: 'XVI',
    name: 'THE TOWER',
    image: 'https://github.com/user-attachments/assets/bcd51730-a614-4679-8469-bd92e1bc0fb3',
    readings: [
      'The Tower crumbles. A codebase left unreviewed decays from within. {pr_number} has waited *{elapsed}*, {target}. The collapse approaches.',
      'Lightning strikes the tower of technical debt. {target}, only your review of {pr_number} can prevent the fall.',
      'Built on unstable foundations. The Tower warns: {pr_number} cannot wait forever. *{elapsed}* of neglect, {target}.',
    ],
  },
  {
    numeral: 'XII',
    name: 'THE HANGED MAN',
    image: 'https://github.com/user-attachments/assets/694d85af-8dcc-49e3-8d2d-a7c4061288b5',
    readings: [
      'Suspended in limbo. {pr_number} hangs between worlds, {target}. *{elapsed}* of waiting. A new perspective is needed: yours.',
      '{target}, the Hanged Man sees the world differently. Perhaps review {pr_number} and gain enlightenment. Or just, you know, approve it.',
      'Patience has its limits. The Hanged Man has been dangling for *{elapsed}*. {target}, cut them down. Review {pr_number}.',
    ],
  },
  {
    numeral: 'XV',
    name: 'THE DEVIL',
    image: 'https://github.com/user-attachments/assets/0f030684-e346-4dfa-a3db-4fe488df224a',
    readings: [
      'You are bound, {target}. Chained to {pr_number} by your own neglect. The Devil grins. *{elapsed}* in bondage.',
      'The Devil whispers: "Ignore it a little longer..." Do not listen, {target}. Break free. Review {pr_number}.',
      'Temptation to procrastinate. The Devil holds {target} captive. {pr_number} is the key to your chains. *{elapsed}*.',
    ],
  },
  {
    numeral: 'X',
    name: 'WHEEL OF FORTUNE',
    image: 'https://github.com/user-attachments/assets/5f7257ae-3e19-4b7f-a6e6-bbeb71e2053b',
    readings: [
      'The wheel turns, {target}. Today you are the reviewer; tomorrow, the reviewed. {pr_number} awaits. *{elapsed}*.',
      'Fortune favors the bold. Be bold, {target}. Review {pr_number}. The wheel has been spinning for *{elapsed}*.',
      'What goes around comes around. {target}, remember this when you need a review. {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'XVIII',
    name: 'THE MOON',
    image: 'https://github.com/user-attachments/assets/2e0528cb-334e-41f2-9087-0d46e7158a92',
    readings: [
      'Illusions cloud your judgment, {target}. You think {pr_number} can wait. The Moon reveals the truth: *{elapsed}* have passed.',
      'Hidden dangers lurk in unreviewed code. The Moon illuminates {pr_number}, {target}. Look closer. *{elapsed}*.',
      'The path is unclear, but the destination is certain: {pr_number} needs review. {target}, the Moon has guided you here. *{elapsed}*.',
    ],
  },
  {
    numeral: 'XI',
    name: 'JUSTICE',
    image: 'https://github.com/user-attachments/assets/5e8b9cea-55b2-42ed-8cd1-08a083c58906',
    readings: [
      'The scales tip. {target}, *{elapsed}* of imbalance. Justice demands you review {pr_number}. Restore equilibrium.',
      'Justice is blind, but she can read diffs. {target}, the verdict is clear: review {pr_number}. *{elapsed}* of deliberation is enough.',
      'Every action has consequences. Inaction too. {target}, Justice weighs your silence on {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'IX',
    name: 'THE HERMIT',
    image: 'https://github.com/user-attachments/assets/57ff9848-0aff-42a1-8c52-046b97cfa19a',
    readings: [
      'The Hermit retreats from responsibility. But {pr_number} follows you into solitude, {target}. *{elapsed}*.',
      'Seek the wisdom within, {target}. The Hermit\'s lantern reveals {pr_number} waiting in the darkness. *{elapsed}*.',
      'You cannot hide on this mountain forever, {target}. The Hermit must descend and review {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'IV',
    name: 'THE EMPEROR',
    image: 'https://github.com/user-attachments/assets/0229526f-2b56-4905-9e4b-cccee41ed8cb',
    readings: [
      'The Emperor commands order. {target}, your domain is chaos until {pr_number} is reviewed. *{elapsed}* of disorder.',
      'Authority demands responsibility. {target}, the Emperor decrees: review {pr_number}. *{elapsed}* is long enough.',
      'A ruler who ignores their duties loses their throne. {target}, {pr_number} waits for your judgment. *{elapsed}*.',
    ],
  },
  {
    numeral: '0',
    name: 'THE FOOL',
    image: 'https://github.com/user-attachments/assets/f33bd8e9-33c9-4fc0-8644-f10da28be310',
    readings: [
      'The Fool walks blissfully toward the edge. {target}, ignoring {pr_number} for *{elapsed}* is a leap of faith no one asked for.',
      'Innocence or ignorance? The Fool doesn\'t know {pr_number} exists. But you do, {target}. *{elapsed}*.',
      'A journey of a thousand reviews begins with a single click. {target}, don\'t be the Fool. {pr_number}. *{elapsed}*.',
    ],
  },
  {
    numeral: 'VII',
    name: 'THE CHARIOT',
    image: 'https://github.com/user-attachments/assets/70c9b9f1-a0cb-4191-95d7-f336cc002784',
    readings: [
      'Victory is within reach, {target}. Seize the reins. Review {pr_number} and ride triumphant. *{elapsed}* on the battlefield.',
      'The Chariot charges forward. Will you lead or be trampled, {target}? {pr_number} waits for *{elapsed}*.',
      'Willpower and determination. The Chariot demands you act, {target}. {pr_number}. *{elapsed}*. Move.',
    ],
  },
  {
    numeral: 'XVII',
    name: 'THE STAR',
    image: 'https://github.com/user-attachments/assets/84ed8103-44f1-446a-87a9-42c716226bc4',
    readings: [
      'Hope fades like a dying star. {target}, {pr_number} once shone bright. *{elapsed}* in darkness. Renew it with your review.',
      'The Star promises renewal. {target}, be the light. Review {pr_number} and restore hope. *{elapsed}* of waiting.',
      'Under the Star\'s light, all is revealed. {target}, the truth: {pr_number} needs you. *{elapsed}*.',
    ],
  },
];

export const DECK_SIZE = DECK.length;

export interface TarotDraw {
  blocks: object[];
  text: string;
  cardName: string;
  collected: number;
  isFullDeck: boolean;
}

export function drawTarotCard(context: HauntingContext, hauntingId: number, userId: string): TarotDraw {
  const drawnNames = getDrawnCards(hauntingId);
  const drawnSet = new Set(drawnNames);

  // Prefer cards not yet collected for this haunting
  const unseen = DECK.filter((c) => !drawnSet.has(c.name));
  const card = unseen.length > 0 ? pickRandom(unseen) : pickRandom(DECK);

  // Record the draw (per-haunting + global collection)
  const isLifetimeFirst = recordDraw(hauntingId, card.name, userId);

  const isNewThisHaunting = !drawnSet.has(card.name);
  const collected = isNewThisHaunting ? drawnSet.size + 1 : drawnSet.size;
  const isFullDeck = collected >= DECK_SIZE;

  // Global collection count for this user
  const globalCollection = getUserCollection(userId);
  const globalCount = globalCollection.length;

  const reading = formatMessage(pickRandom(card.readings), context);
  const fallbackText = `${card.name} - ${reading}`;

  // Haunting deck progress bar
  const filled = '▰'.repeat(collected);
  const empty = '▱'.repeat(DECK_SIZE - collected);
  let progressText = `${filled}${empty}  *${collected}/${DECK_SIZE}* this curse`;
  if (isNewThisHaunting) {
    progressText = `:new: *NEW CARD* · ${progressText}`;
  }

  // Global collection line
  let globalText = `:flower_playing_cards: Lifetime collection: *${globalCount}/${DECK_SIZE}*`;
  if (isLifetimeFirst) {
    globalText = `:star2: *FIRST TIME DRAW!* · ${globalText}`;
  }

  const blocks: object[] = [
    {
      type: 'image',
      image_url: card.image,
      alt_text: `${card.numeral} · ${card.name}`,
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `:flower_playing_cards:  *${card.numeral} · ${card.name}*  :flower_playing_cards:\n\n_${reading}_`,
      },
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: progressText,
        },
      ],
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: globalText,
        },
      ],
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `${context.tier_emoji} *${context.tier_name}* tier  ·  haunted for *${context.elapsed}*  ·  ${context.pr_url}`,
        },
      ],
    },
  ];

  return { blocks, text: fallbackText, cardName: card.name, collected, isFullDeck };
}
