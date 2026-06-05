/**
 * Loadtest Seed - 대량 시드 데이터 생성
 *
 * 기존 seed.ts와 별개로 실행. 기존 데이터 보존 (insert만 추가).
 * N+1 쿼리 효과 측정을 위해 대량 User/Tombstone/Respect 생성.
 *
 * 실행: pnpm seed:loadtest
 */
import {
  PrismaClient,
  BurialStyle,
  TombstoneCategory,
} from '@prisma/client';

const prisma = new PrismaClient();

// ============================================================
// Config
// ============================================================
const USERS_COUNT = 500;
const TOMBSTONES_COUNT = 2000;
const RESPECTS_COUNT = 5000;
const LOADTEST_MARKER = '@loadtest.local'; // 식별/재실행용 이메일 접미사

// ============================================================
// Helpers (seed.ts 패턴 복사)
// ============================================================
const adjectives = [
  'Anonymous',
  'Mysterious',
  'Silent',
  'Wandering',
  'Lost',
  'Brave',
  'Humble',
  'Curious',
  'Sleepy',
  'Hopeful',
  'Weary',
  'Gentle',
  'Wild',
  'Lonely',
  'Wise',
];
const animals = [
  'Pigeon',
  'Fox',
  'Owl',
  'Bear',
  'Wolf',
  'Rabbit',
  'Deer',
  'Crow',
  'Cat',
  'Dog',
  'Penguin',
  'Koala',
  'Panda',
  'Tiger',
  'Eagle',
];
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
];
const AVATAR_STYLES = ['bottts', 'fun-emoji', 'thumbs', 'shapes'];

const TITLES = [
  'The One That Got Away',
  'Lost Dream',
  'Failed Startup',
  'Buried Regret',
  'Missed Chance',
  'Empty Promise',
  'Forgotten Ambition',
  'Broken Heart',
  'Wasted Years',
  'Silent Failure',
  'First Interview',
  'Never Sent',
  'Too Late Apology',
  'Dropped Out',
  'Gave Up Too Soon',
];

const STORIES = [
  'Thought it would last forever. It did not.',
  'Should have seen it coming but ignored every sign.',
  'Failed to launch. Eighteen months of work, zero users.',
  'Never sent the message. Never will.',
  'Dreamed too big, fell too hard.',
  'Everyone said it was a bad idea. I did it anyway.',
  'Pitched to twelve VCs. All passed.',
  'Quit the job for this. Worse decision of my life.',
  'Built for them. They never used it.',
  'Waited too long. Someone else did it better.',
];

function randomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAnonymousName(): string {
  return `${randomElement(adjectives)}${randomElement(animals)}`;
}

function randomIcon(): string {
  return randomElement(icons);
}

function generateRandomAvatarUrl(): string {
  const style = randomElement(AVATAR_STYLES);
  const seed = Math.random().toString(36).substring(2, 15);
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime()),
  );
}

// ============================================================
// Main
// ============================================================
async function main() {
  const startedAt = Date.now();
  console.log('🌱 Loadtest seed starting...');

  const BURIAL_STYLES = Object.values(BurialStyle);
  const CATEGORIES = Object.values(TombstoneCategory);

  // ---------- 1) Users ----------
  console.log(`→ Creating ${USERS_COUNT} users...`);
  const userBatch = Array.from({ length: USERS_COUNT }, (_, i) => ({
    email: `loaduser_${Date.now()}_${i}${LOADTEST_MARKER}`,
    nickname: `${randomAnonymousName()}${i}`,
    avatarUrl: generateRandomAvatarUrl(),
  }));

  await prisma.user.createMany({
    data: userBatch,
    skipDuplicates: true,
  });

  // 모든 loadtest 유저 id 조회 (재실행 누적 포함)
  const loadtestUsers = await prisma.user.findMany({
    where: { email: { endsWith: LOADTEST_MARKER } },
    select: { id: true },
  });
  console.log(`✅ ${loadtestUsers.length} loadtest users in DB`);

  if (loadtestUsers.length === 0) {
    throw new Error('No loadtest users available');
  }

  // ---------- 2) Tombstones ----------
  console.log(`→ Creating ${TOMBSTONES_COUNT} tombstones...`);
  const tombstoneBatch = Array.from({ length: TOMBSTONES_COUNT }, () => ({
    title: `${randomElement(TITLES)} #${Math.floor(Math.random() * 10000)}`,
    story: randomElement(STORIES),
    deathDate: randomDate(new Date('2020-01-01'), new Date()),
    burialStyle: randomElement(BURIAL_STYLES),
    category: randomElement(CATEGORIES),
    anonymousName: randomAnonymousName(),
    icon: randomIcon(),
    authorId: randomElement(loadtestUsers).id,
    respectCount: Math.floor(Math.random() * 100),
    hashtags: [randomElement(icons), randomElement(icons)],
  }));

  await prisma.tombstone.createMany({ data: tombstoneBatch });

  const totalTombstones = await prisma.tombstone.count();
  console.log(`✅ ${totalTombstones} tombstones in DB`);

  // ---------- 3) Respects ----------
  console.log(`→ Creating ${RESPECTS_COUNT} respects...`);
  const allTombstones = await prisma.tombstone.findMany({
    select: { id: true },
  });

  const respectSet = new Set<string>();
  const respectBatch: { userId: string; tombstoneId: string }[] = [];
  let attempts = 0;
  while (respectBatch.length < RESPECTS_COUNT && attempts < RESPECTS_COUNT * 3) {
    attempts++;
    const u = randomElement(loadtestUsers).id;
    const t = randomElement(allTombstones).id;
    const key = `${u}::${t}`;
    if (respectSet.has(key)) continue;
    respectSet.add(key);
    respectBatch.push({ userId: u, tombstoneId: t });
  }

  await prisma.respect.createMany({
    data: respectBatch,
    skipDuplicates: true,
  });
  console.log(`✅ ${respectBatch.length} respects queued`);

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`🎉 Loadtest seed done in ${elapsed}s`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
