import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export type SeedLocation = {
  name: string;
  continent: string;
  country: string;
  state: string;
  city: string;
  district: string;
  postcode: string;
  address: string;
  lat: number;
  lng: number;
};

export type SeedTombstone = {
  id: string;
  title: string;
  story: string;
  deathDate: string;
  burialStyle: string;
  category: string;
  anonymousName: string;
  icon: string;
  hashtags: string[];
  respectCount: number;
  commentCount: number;
  hasRespected: boolean;
  isAscended: boolean;
  imageUrl: string | null;
  ascensionStory: string | null;
  ascensionImageUrl: string | null;
  ascendedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  placeTypes: string[];
  location: SeedLocation;
};

export type SeedComment = {
  id: string;
  tombstoneId: string;
  message: string;
  nickname: string;
  icon: string;
  isAuthor: boolean;
  isOwner: boolean;
  createdAt: string;
};

export type SeedStore = {
  tombstones: SeedTombstone[];
  tombstoneById: Map<string, SeedTombstone>;
  commentsByTombstone: Map<string, SeedComment[]>;
};

const SEED_DIR = resolve(process.cwd(), 'mock-data');

export function loadSeed(): SeedStore {
  const tombstonesPath = resolve(SEED_DIR, 'tombstones.json');
  const commentsPath = resolve(SEED_DIR, 'comments.json');

  if (!existsSync(tombstonesPath) || !existsSync(commentsPath)) {
    throw new Error(
      `Seed files not found at ${SEED_DIR}. Run: pnpm seed (or pnpm seed -- --scale=full)`
    );
  }

  const tombstones = JSON.parse(
    readFileSync(tombstonesPath, 'utf8')
  ) as SeedTombstone[];
  const comments = JSON.parse(
    readFileSync(commentsPath, 'utf8')
  ) as SeedComment[];

  tombstones.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const tombstoneById = new Map<string, SeedTombstone>();
  for (const t of tombstones) tombstoneById.set(t.id, t);

  const commentsByTombstone = new Map<string, SeedComment[]>();
  for (const c of comments) {
    const arr = commentsByTombstone.get(c.tombstoneId);
    if (arr) arr.push(c);
    else commentsByTombstone.set(c.tombstoneId, [c]);
  }
  for (const arr of commentsByTombstone.values()) {
    arr.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  return { tombstones, tombstoneById, commentsByTombstone };
}

export type Bounds = {
  northEast: { lat: number; lng: number };
  southWest: { lat: number; lng: number };
};

export function withinBounds(t: SeedTombstone, b: Bounds): boolean {
  const { lat, lng } = t.location;
  return (
    lat <= b.northEast.lat &&
    lat >= b.southWest.lat &&
    lng <= b.northEast.lng &&
    lng >= b.southWest.lng
  );
}

export function encodeCursor(createdAt: string, id: string): string {
  return Buffer.from(`${createdAt}|${id}`).toString('base64url');
}

export function decodeCursor(
  cursor: string
): { createdAt: string; id: string } | null {
  try {
    const [createdAt, id] = Buffer.from(cursor, 'base64url')
      .toString('utf8')
      .split('|');
    if (!createdAt || !id) return null;
    return { createdAt, id };
  } catch {
    return null;
  }
}

export function paginateByCursor<T extends { id: string; createdAt: string }>(
  items: T[],
  first: number,
  after: string | null
): { edges: T[]; hasNextPage: boolean; endCursor: string | null } {
  let startIdx = 0;
  if (after) {
    const cur = decodeCursor(after);
    if (cur) {
      const idx = items.findIndex(
        (it) => it.createdAt === cur.createdAt && it.id === cur.id
      );
      if (idx >= 0) startIdx = idx + 1;
    }
  }
  const slice = items.slice(startIdx, startIdx + first);
  const hasNextPage = startIdx + first < items.length;
  const last = slice[slice.length - 1];
  const endCursor = last ? encodeCursor(last.createdAt, last.id) : null;
  return { edges: slice, hasNextPage, endCursor };
}
