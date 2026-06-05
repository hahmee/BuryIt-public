// 랜덤 익명 닉네임 (OCP: 새 이름 추가 시 이 배열만 확장)
export const RANDOM_NAMES = [
  'ShadowDreamer',
  'MidnightWanderer',
  'SilentStorm',
  'FoggyMemory',
  'LostSoul42',
  'GhostWriter',
  'DarkHorizon',
  'MysteryGuest'
] as const;

export function pickRandomName(): string {
  return RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
}
