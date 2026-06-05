export type BurialStyleId =
  | 'tombstone'
  | 'mummy'
  | 'viking'
  | 'dia-de-muertos'
  | 'sky-lantern'
  | 'burial-mound'
  | 'coffin'
  | 'urn'
  | 'ghost';

export interface BurialStyle {
  id: BurialStyleId;
  name: string;
  emoji: string;
  description: string;
  region: string;
  actionText: string; // Button text when burying
  color: string; // Theme color for the style
}

// Neon color palette for map markers
export const BURIAL_STYLES: BurialStyle[] = [
  {
    id: 'tombstone',
    name: 'Tombstone',
    emoji: '🪦',
    description: 'Classic western gravestone',
    region: 'Western',
    actionText: 'R.I.P.',
    color: '#8b5cf6' // violet - primary
  },
  {
    id: 'mummy',
    name: 'Mummy',
    emoji: '🧟',
    description: 'Sealed forever in ancient wrappings',
    region: 'Egypt',
    actionText: 'Seal It',
    color: '#f59e0b' // amber/marigold
  },
  {
    id: 'viking',
    name: 'Viking Fire',
    emoji: '🔥',
    description: 'Burn it on a Viking ship',
    region: 'Nordic',
    actionText: 'Burn It',
    color: '#ef4444' // red neon
  },
  {
    id: 'dia-de-muertos',
    name: 'Día de Muertos',
    emoji: '💀',
    description: 'Celebrate with colorful skulls',
    region: 'Mexico',
    actionText: 'Celebrate',
    color: '#ec4899' // pink neon
  },
  {
    id: 'sky-lantern',
    name: 'Sky Lantern',
    emoji: '🏮',
    description: 'Let it float to the sky',
    region: 'Asia',
    actionText: 'Let Go',
    color: '#f97316' // orange neon
  },
  {
    id: 'burial-mound',
    name: 'Burial Mound',
    emoji: '⛰️',
    description: 'Traditional Korean burial mound',
    region: 'Korea',
    actionText: '묻다',
    color: '#22c55e' // green neon
  },
  {
    id: 'coffin',
    name: 'Coffin',
    emoji: '⚰️',
    description: 'Classic vintage coffin',
    region: 'Gothic',
    actionText: 'Bury It',
    color: '#a855f7' // purple neon
  },
  {
    id: 'urn',
    name: 'Cremation Urn',
    emoji: '⚱️',
    description: 'Minimalist modern urn',
    region: 'Modern',
    actionText: 'Cremate',
    color: '#06b6d4' // cyan neon
  },
  {
    id: 'ghost',
    name: 'Ghost',
    emoji: '👻',
    description: 'Ascend as a cute ghost',
    region: 'Universal',
    actionText: 'Ascend',
    color: '#e0e7ff' // light indigo/white glow
  }
];

export function getBurialStyle(id: BurialStyleId): BurialStyle {
  return BURIAL_STYLES.find((s) => s.id === id) || BURIAL_STYLES[0];
}
