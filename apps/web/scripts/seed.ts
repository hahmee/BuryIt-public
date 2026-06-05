import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { faker } from '@faker-js/faker';
import type { SeedComment, SeedTombstone } from '../mock-be/data';

type Scale = 'small' | 'medium' | 'full';

type ScaleConfig = {
  users: number;
  tombstones: number;
  commentsPerTombstoneAvg: number;
};

const SCALES: Record<Scale, ScaleConfig> = {
  small: { users: 1_000, tombstones: 10_000, commentsPerTombstoneAvg: 10 },
  medium: { users: 10_000, tombstones: 100_000, commentsPerTombstoneAvg: 20 },
  full: { users: 50_000, tombstones: 500_000, commentsPerTombstoneAvg: 10 }
};

const CITY_CLUSTERS: Array<{
  name: string;
  city: string;
  country: string;
  continent: string;
  lat: number;
  lng: number;
  weight: number;
}> = [
  {
    name: 'Seoul',
    city: 'Seoul',
    country: 'South Korea',
    continent: 'AS',
    lat: 37.5665,
    lng: 126.978,
    weight: 20
  },
  {
    name: 'Tokyo',
    city: 'Tokyo',
    country: 'Japan',
    continent: 'AS',
    lat: 35.6762,
    lng: 139.6503,
    weight: 16
  },
  {
    name: 'New York',
    city: 'New York',
    country: 'United States',
    continent: 'NA',
    lat: 40.7128,
    lng: -74.006,
    weight: 15
  },
  {
    name: 'San Francisco',
    city: 'San Francisco',
    country: 'United States',
    continent: 'NA',
    lat: 37.7749,
    lng: -122.4194,
    weight: 8
  },
  {
    name: 'London',
    city: 'London',
    country: 'United Kingdom',
    continent: 'EU',
    lat: 51.5074,
    lng: -0.1278,
    weight: 12
  },
  {
    name: 'Paris',
    city: 'Paris',
    country: 'France',
    continent: 'EU',
    lat: 48.8566,
    lng: 2.3522,
    weight: 10
  },
  {
    name: 'Berlin',
    city: 'Berlin',
    country: 'Germany',
    continent: 'EU',
    lat: 52.52,
    lng: 13.405,
    weight: 7
  },
  {
    name: 'Sydney',
    city: 'Sydney',
    country: 'Australia',
    continent: 'OC',
    lat: -33.8688,
    lng: 151.2093,
    weight: 6
  },
  {
    name: 'Singapore',
    city: 'Singapore',
    country: 'Singapore',
    continent: 'AS',
    lat: 1.3521,
    lng: 103.8198,
    weight: 8
  },
  {
    name: 'São Paulo',
    city: 'São Paulo',
    country: 'Brazil',
    continent: 'SA',
    lat: -23.5505,
    lng: -46.6333,
    weight: 8
  }
];

const BURIAL_STYLES = [
  'BURIAL_MOUND',
  'COFFIN',
  'DIA_DE_MUERTOS',
  'GHOST',
  'MUMMY',
  'SKY_LANTERN',
  'TOMBSTONE',
  'URN',
  'VIKING'
];

const CATEGORIES = [
  'work',
  'love',
  'school',
  'family',
  'health',
  'money',
  'self',
  'social'
];
const HASHTAG_POOL = [
  'cringe',
  'work',
  'love',
  'school',
  'family',
  'money',
  'fail',
  'breakup',
  'exam',
  'interview',
  'awkward',
  'late',
  'lost',
  'confession'
];
const ICONS = ['skull', 'ghost', 'urn', 'candle', 'flower'];

function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((s, it) => s + it.weight, 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

function jitter(base: number, radiusDeg: number): number {
  return base + (Math.random() - 0.5) * 2 * radiusDeg;
}

function randomCreatedAt(): string {
  const now = Date.now();
  const yearMs = 365 * 24 * 60 * 60 * 1000;
  const delta = Math.floor(Math.random() * yearMs);
  return new Date(now - delta).toISOString();
}

function generateTombstone(idx: number): SeedTombstone {
  const cluster = pickWeighted(CITY_CLUSTERS);
  const lat = jitter(cluster.lat, 0.15);
  const lng = jitter(cluster.lng, 0.15);
  const createdAt = randomCreatedAt();
  const isAscended = Math.random() < 0.05;
  const respectCount = Math.floor(Math.random() ** 3 * 500);

  return {
    id: `t-${idx}`,
    title: faker.lorem.sentence({ min: 3, max: 7 }),
    story: faker.lorem.paragraph({ min: 1, max: 3 }),
    deathDate: createdAt,
    burialStyle: faker.helpers.arrayElement(BURIAL_STYLES),
    category: faker.helpers.arrayElement(CATEGORIES),
    anonymousName: faker.internet.username(),
    icon: faker.helpers.arrayElement(ICONS),
    hashtags: faker.helpers.arrayElements(HASHTAG_POOL, { min: 0, max: 3 }),
    respectCount,
    commentCount: 0,
    hasRespected: false,
    isAscended,
    imageUrl: null,
    ascensionStory: isAscended ? faker.lorem.paragraph(1) : null,
    ascensionImageUrl: null,
    ascendedAt: isAscended ? createdAt : null,
    createdAt,
    updatedAt: createdAt,
    isOwner: false,
    placeTypes: [],
    location: {
      name: cluster.name,
      continent: cluster.continent,
      country: cluster.country,
      state: cluster.name,
      city: cluster.city,
      district: '',
      postcode: faker.location.zipCode(),
      address: faker.location.streetAddress(),
      lat,
      lng
    }
  };
}

function generateComment(
  tombstoneId: string,
  idx: number,
  createdAt: string
): SeedComment {
  return {
    id: `c-${tombstoneId}-${idx}`,
    tombstoneId,
    message: faker.lorem.sentence({ min: 3, max: 12 }),
    nickname: faker.internet.username(),
    icon: faker.helpers.arrayElement(ICONS),
    isAuthor: false,
    isOwner: false,
    createdAt
  };
}

function parseArgs(): {
  scale: Scale;
  seed: number;
  hotTombstoneComments: number;
} {
  const args = process.argv.slice(2);
  let scale: Scale = 'small';
  let seed = 1;
  let hotTombstoneComments = 0;
  for (const a of args) {
    const m = a.match(/^--scale=(small|medium|full)$/);
    if (m) scale = m[1] as Scale;
    const s = a.match(/^--seed=(\d+)$/);
    if (s) seed = Number(s[1]);
    const h = a.match(/^--hot-tombstone-comments=(\d+)$/);
    if (h) hotTombstoneComments = Number(h[1]);
  }
  return { scale, seed, hotTombstoneComments };
}

function main() {
  const { scale, seed, hotTombstoneComments } = parseArgs();
  const cfg = SCALES[scale];
  faker.seed(seed);

  process.stdout.write(
    `Seeding [${scale}] → ${cfg.tombstones} tombstones, avg ${cfg.commentsPerTombstoneAvg} comments\n`
  );

  const outDir = resolve(process.cwd(), 'mock-data');
  mkdirSync(outDir, { recursive: true });

  const tombstones: SeedTombstone[] = new Array(cfg.tombstones);
  for (let i = 0; i < cfg.tombstones; i++) {
    tombstones[i] = generateTombstone(i);
    if (i > 0 && i % 50_000 === 0) process.stdout.write(`  tombstones: ${i}\n`);
  }

  let totalComments = 0;
  const comments: SeedComment[] = [];
  for (let tIdx = 0; tIdx < tombstones.length; tIdx++) {
    const t = tombstones[tIdx];
    const n =
      tIdx === 0 && hotTombstoneComments > 0
        ? hotTombstoneComments
        : Math.floor(Math.random() * cfg.commentsPerTombstoneAvg * 2);
    t.commentCount = n;
    const baseTs = new Date(t.createdAt).getTime();
    for (let i = 0; i < n; i++) {
      const ts = new Date(baseTs + (i + 1) * 60_000).toISOString();
      comments.push(generateComment(t.id, i, ts));
    }
    totalComments += n;
    if (comments.length > 0 && comments.length % 500_000 === 0) {
      process.stdout.write(`  comments: ${comments.length}\n`);
    }
  }
  if (hotTombstoneComments > 0) {
    process.stdout.write(
      `Hot tombstone: ${tombstones[0].id} with ${hotTombstoneComments} comments\n`
    );
  }

  process.stdout.write(
    `Writing ${tombstones.length} tombstones, ${totalComments} comments to ${outDir}\n`
  );
  writeFileSync(resolve(outDir, 'tombstones.json'), JSON.stringify(tombstones));
  writeFileSync(resolve(outDir, 'comments.json'), JSON.stringify(comments));
  writeFileSync(
    resolve(outDir, 'meta.json'),
    JSON.stringify(
      {
        scale,
        seed,
        tombstones: tombstones.length,
        comments: totalComments,
        generatedAt: new Date().toISOString()
      },
      null,
      2
    )
  );

  process.stdout.write('Done.\n');
}

main();
