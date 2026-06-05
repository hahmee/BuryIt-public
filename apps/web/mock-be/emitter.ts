import { faker } from '@faker-js/faker';
import { pubsub } from './pubsub';
import type { SeedStore, SeedTombstone } from './data';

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

function generateLiveTombstone(store: SeedStore): SeedTombstone {
  const sample =
    store.tombstones[Math.floor(Math.random() * store.tombstones.length)];
  const now = new Date().toISOString();
  return {
    id: `live-${faker.string.uuid()}`,
    title: faker.lorem.sentence(4),
    story: faker.lorem.paragraph(2),
    deathDate: now,
    burialStyle: faker.helpers.arrayElement(BURIAL_STYLES),
    category: sample?.category ?? 'misc',
    anonymousName: faker.internet.username(),
    icon: 'skull',
    hashtags: faker.helpers.arrayElements(
      ['cringe', 'work', 'love', 'school'],
      { min: 0, max: 2 }
    ),
    respectCount: 0,
    commentCount: 0,
    hasRespected: false,
    isAscended: false,
    imageUrl: null,
    ascensionStory: null,
    ascensionImageUrl: null,
    ascendedAt: null,
    createdAt: now,
    updatedAt: now,
    isOwner: false,
    placeTypes: sample?.placeTypes ?? [],
    location: sample?.location ?? {
      name: faker.location.city(),
      continent: 'AS',
      country: faker.location.country(),
      state: faker.location.state(),
      city: faker.location.city(),
      district: '',
      postcode: faker.location.zipCode(),
      address: faker.location.streetAddress(),
      lat: faker.location.latitude(),
      lng: faker.location.longitude()
    }
  };
}

export type EmitterOptions = {
  ratePerMin: number;
  burstRps: number;
  burstMs: number;
};

export function startEmitter(
  store: SeedStore,
  opts: EmitterOptions
): () => void {
  const baseIntervalMs = Math.max(
    1,
    Math.floor(60_000 / Math.max(1, opts.ratePerMin))
  );
  const baseTimer = setInterval(() => {
    pubsub.publish('tombstoneCreated', generateLiveTombstone(store));
  }, baseIntervalMs);

  let burstTimer: NodeJS.Timeout | null = null;
  let burstStopTimer: NodeJS.Timeout | null = null;
  if (opts.burstRps > 0 && opts.burstMs > 0) {
    const burstIntervalMs = Math.max(1, Math.floor(1000 / opts.burstRps));
    burstTimer = setInterval(() => {
      pubsub.publish('tombstoneCreated', generateLiveTombstone(store));
    }, burstIntervalMs);
    burstStopTimer = setTimeout(() => {
      if (burstTimer) clearInterval(burstTimer);
      burstTimer = null;
    }, opts.burstMs);
  }

  return () => {
    clearInterval(baseTimer);
    if (burstTimer) clearInterval(burstTimer);
    if (burstStopTimer) clearTimeout(burstStopTimer);
  };
}
