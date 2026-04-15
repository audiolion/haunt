import { PackType, PackItem } from '../../types';
import { getAsset, PACK_VARIANTS } from '../../assets';
import { PACK_NAMES } from './packs-notify';
import { getCard } from './tarot';
import { getRuneDef } from './runes';

/** Build the initial pack opening message with face-down cards */
export function buildPackOpenMessage(
  packId: number,
  packType: PackType,
  items: PackItem[]
): { text: string; blocks: object[] } {
  const packAsset = PACK_VARIANTS[packType];
  const packEmoji = packAsset?.placeholder ?? ':package:';

  const blocks: object[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${PACK_NAMES[packType]}`,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `${packEmoji} _The mist parts... ${items.length} offerings emerge from the void._`,
      },
    },
    {
      type: 'actions',
      elements: items.map((_, i) => ({
        type: 'button',
        text: {
          type: 'plain_text',
          text: `:question: Card ${i + 1}`,
        },
        action_id: `pack_reveal_${i}`,
        value: JSON.stringify({ packId, index: i }),
      })),
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: '_Reveal cards, then claim one to add to your collection._',
        },
      ],
    },
  ];

  return {
    text: `Opening ${PACK_NAMES[packType]}...`,
    blocks,
  };
}

/** Build the message after a card has been revealed */
export function buildRevealedMessage(
  packId: number,
  packType: PackType,
  items: PackItem[],
  revealedIndices: Set<number>
): { text: string; blocks: object[] } {
  const packAsset = PACK_VARIANTS[packType];
  const packEmoji = packAsset?.placeholder ?? ':package:';

  const cardDisplays = items.map((item, i) => {
    if (revealedIndices.has(i)) {
      return formatPackItem(item);
    }
    return ':grey_question: _???_';
  });

  const blocks: object[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${PACK_NAMES[packType]}`,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: cardDisplays.join('\n\n'),
      },
    },
  ];

  // Add action buttons: reveal unrevealed cards, claim revealed ones
  const elements: object[] = [];

  for (let i = 0; i < items.length; i++) {
    if (!revealedIndices.has(i)) {
      elements.push({
        type: 'button',
        text: {
          type: 'plain_text',
          text: `:question: Card ${i + 1}`,
        },
        action_id: `pack_reveal_${i}`,
        value: JSON.stringify({ packId, index: i }),
      });
    } else {
      elements.push({
        type: 'button',
        text: {
          type: 'plain_text',
          text: `Claim ${items[i].name}`,
        },
        action_id: `pack_claim_${i}`,
        value: JSON.stringify({ packId, index: i }),
        style: 'primary',
      });
    }
  }

  if (elements.length > 0) {
    blocks.push({
      type: 'actions',
      elements,
    });
  }

  blocks.push({
    type: 'context',
    elements: [
      {
        type: 'mrkdwn',
        text: '_Reveal cards to see what awaits. Claim one to keep it._',
      },
    ],
  });

  return {
    text: `Opening ${PACK_NAMES[packType]}...`,
    blocks,
  };
}

/** Build the final message after a card has been claimed */
export function buildClaimedMessage(
  packType: PackType,
  items: PackItem[],
  claimedIndex: number
): { text: string; blocks: object[] } {
  const claimed = items[claimedIndex];

  const cardDisplays = items.map((item, i) => {
    if (i === claimedIndex) {
      return `:star2: ${formatPackItem(item)} :star2:`;
    }
    return `~${formatPackItemBrief(item)}~`;
  });

  const blocks: object[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${PACK_NAMES[packType]}`,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: cardDisplays.join('\n\n'),
      },
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `_${claimed.name} claimed! The unchosen offerings dissolve into shadow..._`,
        },
      ],
    },
  ];

  return {
    text: `Claimed ${claimed.name} from ${PACK_NAMES[packType]}`,
    blocks,
  };
}

function formatPackItem(item: PackItem): string {
  const asset = getAsset(item.type === 'tarot' ? 'tarot' : 'rune', item.name);
  const icon = asset.type === 'emoji' ? asset.text : ':sparkles:';
  const newBadge = item.isNew ? ' :new:' : '';

  if (item.type === 'tarot') {
    const card = getCard(item.name);
    return `${icon} *${card?.numeral ?? ''} · ${item.name}*${newBadge}`;
  }

  const rune = getRuneDef(item.name);
  return `${icon} *${item.name}*${rune ? ` — _${rune.virtue}_` : ''}${newBadge}`;
}

function formatPackItemBrief(item: PackItem): string {
  if (item.type === 'tarot') {
    const card = getCard(item.name);
    return `${card?.numeral ?? ''} · ${item.name}`;
  }
  return item.name;
}
