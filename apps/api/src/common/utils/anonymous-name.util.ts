// Anonymous identity generation utility for BuryIt
// Graveyard-themed words for the anonymous profile system

const adjectives = [
  'Silent',
  'Wandering',
  'Fading',
  'Hollow',
  'Misty',
  'Lonely',
  'Drifting',
  'Forgotten',
  'Restless',
  'Pale',
  'Quiet',
  'Hidden',
  'Lost',
  'Distant',
  'Sleepy',
  'Gentle',
  'Passing',
  'Fleeting',
  'Shadowy',
  'Moonlit',
];

const nouns = [
  'Star',
  'Shadow',
  'Soul',
  'Ghost',
  'Moon',
  'Ember',
  'Whisper',
  'Spirit',
  'Dream',
  'Echo',
  'Flame',
  'Cloud',
  'Mist',
  'Wanderer',
  'Traveler',
  'Seeker',
  'Memory',
  'Light',
  'Wind',
  'Silence',
];

// Icons available for anonymous profiles (lucide-react icon names)
const icons = [
  'moon',
  'star',
  'cloud',
  'ghost',
  'flame',
  'sparkles',
  'skull',
  'heart',
  'feather',
  'leaf',
  'snowflake',
  'sun',
  'eye',
  'zap',
  'droplet',
  'wind',
  'mountain',
  'compass',
];

/**
 * Generate a random anonymous name (e.g., "SilentStar", "WanderingGhost")
 */
export function generateAnonymousName(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];

  return `${adj}${noun}`;
}

/**
 * Generate a random anonymous name with number (e.g., "SilentStar42")
 * Use this when you need more uniqueness within a context
 */
export function generateAnonymousNameWithNumber(): string {
  const name = generateAnonymousName();
  const number = Math.floor(Math.random() * 100);

  return `${name}${number}`;
}

/**
 * Generate a random icon name for anonymous profile
 */
export function generateAnonymousIcon(): string {
  return icons[Math.floor(Math.random() * icons.length)];
}

/**
 * Generate a unique anonymous identity (name + icon) that doesn't conflict with existing ones
 * @param existingNames - Array of already used names in this context
 * @param existingIcons - Array of already used icons in this context (optional)
 * @param maxAttempts - Maximum attempts before falling back to numbered name
 */
export function generateUniqueAnonymousIdentity(
  existingNames: string[],
  existingIcons: string[] = [],
  maxAttempts = 50,
): { nickname: string; icon: string } {
  const existingNameSet = new Set(existingNames);
  const existingIconSet = new Set(existingIcons);

  // Try to find unique name
  let nickname = '';
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = generateAnonymousName();
    if (!existingNameSet.has(candidate)) {
      nickname = candidate;
      break;
    }
  }

  // Fallback: add number if no unique name found
  if (!nickname) {
    let counter = 1;
    let base = generateAnonymousName();
    while (existingNameSet.has(`${base}${counter}`)) {
      counter++;
      if (counter > 100) {
        base = generateAnonymousName();
        counter = 1;
      }
    }
    nickname = `${base}${counter}`;
  }

  // Try to find unique icon (less critical, can repeat)
  let icon = generateAnonymousIcon();
  for (let i = 0; i < 10; i++) {
    if (!existingIconSet.has(icon)) {
      break;
    }
    icon = generateAnonymousIcon();
  }

  return { nickname, icon };
}

/**
 * Get all available icons
 */
export function getAvailableIcons(): string[] {
  return [...icons];
}

/**
 * Get all available adjectives
 */
export function getAvailableAdjectives(): string[] {
  return [...adjectives];
}

/**
 * Get all available nouns
 */
export function getAvailableNouns(): string[] {
  return [...nouns];
}
