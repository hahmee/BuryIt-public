import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'nestjs-prisma';

export interface SimilarTombstone {
  id: string;
  title: string;
  story: string;
  similarity: number;
  respectCount: number;
}

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly apiKey: string;
  private readonly modelId = 'sentence-transformers/all-MiniLM-L6-v2';

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.apiKey = this.config.get<string>('HUGGINGFACE_API_KEY') || '';
    if (!this.apiKey) {
      this.logger.warn('HUGGINGFACE_API_KEY not configured');
    }
  }

  /**
   * Generate embedding for text using Hugging Face Inference API
   * Returns 384-dimensional vector for all-MiniLM-L6-v2
   */
  async generateEmbedding(text: string): Promise<number[] | null> {
    if (!this.apiKey) {
      this.logger.warn('Skipping embedding generation: API key not configured');
      return null;
    }

    try {
      const response = await fetch(
        `https://router.huggingface.co/hf-inference/models/${this.modelId}/pipeline/feature-extraction`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: text,
            options: { wait_for_model: true },
          }),
        },
      );

      if (!response.ok) {
        const error = await response.text();
        this.logger.error(`Hugging Face API error: ${response.status} - ${error}`);
        return null;
      }

      const embedding = await response.json();

      // API returns array directly for single input
      if (Array.isArray(embedding) && embedding.length === 384) {
        return embedding;
      }

      this.logger.error('Unexpected embedding format:', embedding);
      return null;
    } catch (error) {
      this.logger.error('Failed to generate embedding:', error);
      return null;
    }
  }

  /**
   * Create embedding text from tombstone data
   * Combines title, story, and hashtags for better context
   */
  createEmbeddingText(title: string, story: string, hashtags: string[]): string {
    const hashtagStr = hashtags.length > 0 ? ` Tags: ${hashtags.join(', ')}` : '';
    return `${title}. ${story}${hashtagStr}`;
  }

  /**
   * Save embedding to tombstone
   */
  async saveEmbedding(tombstoneId: string, embedding: number[]): Promise<void> {
    try {
      const vectorStr = `[${embedding.join(',')}]`;
      await this.prisma.$executeRawUnsafe(
        `UPDATE "Tombstone" SET embedding = $1::public.vector WHERE id = $2`,
        vectorStr,
        tombstoneId,
      );
    } catch (error) {
      this.logger.error('saveEmbedding failed:', error);
    }
  }

  /**
   * Find similar tombstones using cosine similarity
   */
  async findSimilar(
    tombstoneId: string,
    limit: number = 5,
  ): Promise<SimilarTombstone[]> {
    try {
      const result = await this.prisma.$queryRawUnsafe<
        Array<{ id: string; title: string; story: string; similarity: number; respectCount: number }>
      >(
        `
        SELECT
          t2.id,
          t2.title,
          t2.story,
          t2."respectCount" as "respectCount",
          1 - (t1.embedding OPERATOR(public.<=>) t2.embedding) as similarity
        FROM "Tombstone" t1
        JOIN "Tombstone" t2 ON t1.id != t2.id
        WHERE t1.id = $1
          AND t1.embedding IS NOT NULL
          AND t2.embedding IS NOT NULL
          AND t2."isHidden" = false
        ORDER BY t1.embedding OPERATOR(public.<=>) t2.embedding
        LIMIT $2
        `,
        tombstoneId,
        limit,
      );

      return result;
    } catch (error) {
      this.logger.error('findSimilar failed:', error);
      return [];
    }
  }

  /**
   * Find similar tombstones by embedding vector directly
   * Used when we have the embedding but not the tombstone ID
   */
  async findSimilarByEmbedding(
    embedding: number[],
    excludeId?: string,
    limit: number = 5,
  ): Promise<SimilarTombstone[]> {
    try {
      const vectorStr = `[${embedding.join(',')}]`;
      const excludeClause = excludeId ? `AND id != $3` : '';
      const params = excludeId
        ? [vectorStr, limit, excludeId]
        : [vectorStr, limit];

      const result = await this.prisma.$queryRawUnsafe<
        Array<{ id: string; title: string; story: string; similarity: number; respectCount: number }>
      >(
        `
        SELECT
          id,
          title,
          story,
          "respectCount" as "respectCount",
          1 - (embedding OPERATOR(public.<=>) $1::public.vector) as similarity
        FROM "Tombstone"
        WHERE embedding IS NOT NULL
          AND "isHidden" = false
          ${excludeClause}
        ORDER BY embedding OPERATOR(public.<=>) $1::public.vector
        LIMIT $2
        `,
        ...params,
      );

      return result;
    } catch (error) {
      this.logger.error('findSimilarByEmbedding failed:', error);
      return [];
    }
  }

  /**
   * Count tombstones with similar content (similarity > threshold)
   */
  async countSimilar(
    embedding: number[],
    threshold: number = 0.7,
    excludeId?: string,
  ): Promise<number> {
    try {
      const vectorStr = `[${embedding.join(',')}]`;
      const excludeClause = excludeId ? `AND id != $3` : '';
      const params = excludeId
        ? [vectorStr, threshold, excludeId]
        : [vectorStr, threshold];

      const result = await this.prisma.$queryRawUnsafe<Array<{ count: bigint }>>(
        `
        SELECT COUNT(*) as count
        FROM "Tombstone"
        WHERE embedding IS NOT NULL
          AND "isHidden" = false
          AND 1 - (embedding OPERATOR(public.<=>) $1::public.vector) > $2
          ${excludeClause}
        `,
        ...params,
      );

      return Number(result[0]?.count || 0);
    } catch (error) {
      this.logger.error('countSimilar failed:', error);
      return 0;
    }
  }
}
