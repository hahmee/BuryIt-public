/**
 * 기존 묘비에 embedding 백필하는 스크립트
 * 실행: npx ts-node scripts/backfill-embeddings.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;
const MODEL_ID = 'sentence-transformers/all-MiniLM-L6-v2';

async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!HUGGINGFACE_API_KEY) {
    console.error('HUGGINGFACE_API_KEY not set');
    return null;
  }

  try {
    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${MODEL_ID}/pipeline/feature-extraction`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: text,
          options: { wait_for_model: true },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error(`API error: ${response.status} - ${error}`);
      return null;
    }

    const embedding = await response.json();
    if (Array.isArray(embedding) && embedding.length === 384) {
      return embedding;
    }

    console.error('Unexpected embedding format');
    return null;
  } catch (error) {
    console.error('Failed to generate embedding:', error);
    return null;
  }
}

async function main() {
  console.log('Starting embedding backfill...');

  // embedding이 없는 묘비 찾기
  const tombstones = await prisma.tombstone.findMany({
    where: {
      // embedding이 null인 것들 (raw query로 체크해야 함)
    },
    select: {
      id: true,
      title: true,
      story: true,
      hashtags: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50, // 한 번에 50개씩
  });

  console.log(`Found ${tombstones.length} tombstones to process`);

  // search_path 먼저 설정 (public=pgvector, blog=Tombstone 테이블)
  await prisma.$executeRawUnsafe(`SET search_path TO public, blog`);

  for (const tombstone of tombstones) {
    // embedding 있는지 체크
    const existing = await prisma.$queryRawUnsafe<Array<{ has: boolean }>>(
      `SELECT embedding IS NOT NULL as has FROM "Tombstone" WHERE id = $1`,
      tombstone.id
    );

    if (existing[0]?.has) {
      console.log(`Skipping ${tombstone.id} - already has embedding`);
      continue;
    }

    const text = `${tombstone.title}. ${tombstone.story}${
      tombstone.hashtags.length > 0 ? ` Tags: ${tombstone.hashtags.join(', ')}` : ''
    }`;

    console.log(`Processing: ${tombstone.title}`);

    const embedding = await generateEmbedding(text);
    if (!embedding) {
      console.log(`  Failed to generate embedding`);
      continue;
    }

    // embedding 저장 (vector 타입)
    const vectorStr = `[${embedding.join(',')}]`;
    await prisma.$executeRawUnsafe(
      `UPDATE "Tombstone" SET embedding = $1::vector WHERE id = $2`,
      vectorStr,
      tombstone.id
    );

    console.log(`  ✅ Saved embedding`);

    // Rate limit 방지 (1초 대기)
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.log('Done!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
