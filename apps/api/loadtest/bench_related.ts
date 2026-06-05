/**
 * Benchmark - getUserPreferredTags (로그인 유저 관련 추천)
 *
 * 서비스 핵심 병목 측정:
 *   - 매 relatedTombstones 요청마다 Respect 50개 + 해시태그 빈도 집계 실행
 *   - userId 기준 캐싱 없음 → 같은 유저의 반복 요청이 매번 DB 히트
 *
 * 사용법:
 *   pnpm ts-node loadtest/bench_related.ts
 *
 * Env:
 *   ITER=200 (기본)           반복 횟수
 *   BASE_URL=localhost:3000   서버 주소
 */
import { PrismaClient } from '@prisma/client';
import * as jwt from 'jsonwebtoken';
import { performance } from 'perf_hooks';

const prisma = new PrismaClient();

const ITER = Number(process.env.ITER ?? 200);
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000/graphql';
const SECRET = process.env.JWT_ACCESS_SECRET;

if (!SECRET) {
  console.error('❌ JWT_ACCESS_SECRET env required');
  process.exit(1);
}

interface Stats {
  avg: number;
  p50: number;
  p95: number;
  p99: number;
  min: number;
  max: number;
  total: number;
  firstCall: number;
  rps: number;
}

function summarize(timings: number[]): Stats {
  const sorted = [...timings].sort((a, b) => a - b);
  const total = timings.reduce((s, t) => s + t, 0);
  return {
    avg: total / timings.length,
    p50: sorted[Math.floor(timings.length * 0.5)],
    p95: sorted[Math.floor(timings.length * 0.95)],
    p99: sorted[Math.floor(timings.length * 0.99)],
    min: sorted[0],
    max: sorted[sorted.length - 1],
    total,
    firstCall: timings[0],
    rps: timings.length / (total / 1000),
  };
}

function fmt(n: number) {
  return n.toFixed(2);
}

async function main() {
  console.log(`\n🎯 Benchmark: getUserPreferredTags (${ITER} iterations)\n`);

  // 1. Respect 가장 많은 userId
  const topUsers = await prisma.$queryRaw<
    Array<{ userId: string; cnt: bigint }>
  >`
    SELECT "userId", COUNT(*)::int8 AS cnt
    FROM "blog"."Respect"
    GROUP BY "userId"
    ORDER BY cnt DESC
    LIMIT 1
  `;

  if (topUsers.length === 0) {
    throw new Error('No respects — run seed:loadtest first');
  }

  const userId = topUsers[0].userId;
  const respectCount = Number(topUsers[0].cnt);
  console.log(`User:  ${userId}`);
  console.log(`       (${respectCount} respects in history)`);

  // 2. JWT 생성
  const token = jwt.sign({ userId }, SECRET, { expiresIn: '1h' });

  // 3. 임의 tombstone 하나
  const tombstone = await prisma.tombstone.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });
  if (!tombstone) throw new Error('No tombstone');

  console.log(`Target tombstone: ${tombstone.id}`);
  console.log(`Endpoint: ${BASE_URL}\n`);

  // 4. warm-up 3회
  for (let i = 0; i < 3; i++) {
    await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: `query($id: String!) { relatedTombstones(tombstoneId: $id, limit: 5) { id title } }`,
        variables: { id: tombstone.id },
      }),
    });
  }

  // 5. 측정
  const timings: number[] = [];
  const progressEvery = Math.max(1, Math.floor(ITER / 10));
  process.stdout.write(`Running ${ITER} requests`);

  for (let i = 0; i < ITER; i++) {
    const start = performance.now();
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        query: `query($id: String!) { relatedTombstones(tombstoneId: $id, limit: 5) { id title } }`,
        variables: { id: tombstone.id },
      }),
    });
    const body = await res.text();
    const elapsed = performance.now() - start;
    timings.push(elapsed);

    if (i === 0 && body.includes('errors')) {
      console.error(`\n❌ GraphQL error: ${body.slice(0, 200)}`);
      process.exit(1);
    }
    if ((i + 1) % progressEvery === 0) process.stdout.write('.');
  }
  console.log(' done\n');

  // 6. 리포트
  const stats = summarize(timings);
  console.log(`── Results ──────────────────`);
  console.log(`  first call : ${fmt(stats.firstCall)} ms (cold)`);
  console.log(`  avg        : ${fmt(stats.avg)} ms`);
  console.log(`  p50        : ${fmt(stats.p50)} ms`);
  console.log(`  p95        : ${fmt(stats.p95)} ms`);
  console.log(`  p99        : ${fmt(stats.p99)} ms`);
  console.log(`  min/max    : ${fmt(stats.min)} / ${fmt(stats.max)} ms`);
  console.log(`  throughput : ${fmt(stats.rps)} req/s (serial)`);
  console.log(`  total time : ${fmt(stats.total / 1000)} s\n`);

  // JSON 저장 (Before/After 비교용)
  const label = process.env.LABEL ?? 'unlabeled';
  const outPath = `loadtest/results/bench_related_${label}.json`;
  require('fs').writeFileSync(outPath, JSON.stringify({ label, iter: ITER, userId, respectCount, stats }, null, 2));
  console.log(`📝 Saved: ${outPath}\n`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
