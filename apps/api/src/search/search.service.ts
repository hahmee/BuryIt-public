import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';

import {
  SearchedHashtag,
  SearchedTombstone,
  SearchResult,
} from './models/search-result.model';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  private useTrgm = true; // pg_trgm 확장 사용 가능 여부

  constructor(private prisma: PrismaService) {
    // pg_trgm 확장 확인 (첫 요청 시)
    this.checkTrgmExtension();
  }

  /**
   * pg_trgm 확장 설치 여부 확인
   */
  private async checkTrgmExtension() {
    try {
      const rows = await this.prisma.$queryRaw<Array<{ exists: boolean }>>`
        SELECT EXISTS(
          SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm'
        ) AS exists
      `;
      this.useTrgm = rows[0]?.exists === true;
      if (this.useTrgm) {
        this.logger.log('pg_trgm extension available - using optimized search');
      } else {
        this.logger.warn(
          'pg_trgm extension not available - falling back to ILIKE search',
        );
      }
    } catch {
      this.useTrgm = false;
      this.logger.warn(
        'pg_trgm extension check failed - falling back to ILIKE search',
      );
    }
  }

  /**
   * 통합 검색: 해시태그 + 묘비(제목, 스토리)
   */
  async search(
    query: string,
    hashtagLimit = 5,
    tombstoneLimit = 5,
  ): Promise<SearchResult> {
    if (!query || query.length < 2) {
      return { hashtags: [], tombstones: [] };
    }

    // # 기호 제거 (해시태그 검색 시 #hipster → hipster)
    const normalizedQuery = query.toLowerCase().trim().replace(/^#/, '');

    // 병렬로 검색 실행
    const [hashtags, tombstones] = await Promise.all([
      this.searchHashtags(normalizedQuery, hashtagLimit),
      this.searchTombstones(normalizedQuery, tombstoneLimit),
    ]);

    return { hashtags, tombstones };
  }

  /**
   * 해시태그 검색 (pg_trgm 유사도 또는 ILIKE)
   */
  private async searchHashtags(
    query: string,
    limit: number,
  ): Promise<SearchedHashtag[]> {
    if (this.useTrgm) {
      // pg_trgm 유사도 검색 (GIN 인덱스 활용)
      const hashtags = await this.prisma.$queryRaw<
        { name: string; usageCount: number; similarity: number }[]
      >`
        SELECT name, "usageCount", public.similarity(name, ${query}) as similarity
        FROM "Hashtag"
        WHERE name OPERATOR(public.%) ${query} OR name ILIKE ${'%' + query + '%'}
        ORDER BY similarity DESC, "usageCount" DESC
        LIMIT ${limit}
      `;

      return hashtags.map((h) => ({
        tag: h.name,
        usageCount: h.usageCount,
      }));
    }

    // Fallback: ILIKE 검색
    const hashtags = await this.prisma.hashtag.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
      },
      orderBy: { usageCount: 'desc' },
      take: limit,
      select: { name: true, usageCount: true },
    });

    return hashtags.map((h) => ({
      tag: h.name,
      usageCount: h.usageCount,
    }));
  }

  /**
   * 묘비 검색 (pg_trgm 유사도 또는 ILIKE)
   */
  private async searchTombstones(
    query: string,
    limit: number,
  ): Promise<SearchedTombstone[]> {
    if (this.useTrgm) {
      // pg_trgm 유사도 검색 (GIN 인덱스 활용)
      const tombstones = await this.prisma.$queryRaw<
        {
          id: string;
          title: string;
          story: string;
          burialStyle: string;
          anonymousName: string;
          respectCount: number;
          hashtags: string[];
          similarity: number;
        }[]
      >`
        SELECT
          id, title, story, "burialStyle", "anonymousName",
          "respectCount", hashtags,
          GREATEST(public.similarity(title, ${query}), public.similarity(story, ${query})) as similarity
        FROM "Tombstone"
        WHERE
          title OPERATOR(public.%) ${query} OR story OPERATOR(public.%) ${query}
          OR title ILIKE ${'%' + query + '%'} OR story ILIKE ${
        '%' + query + '%'
      }
        ORDER BY similarity DESC, "respectCount" DESC
        LIMIT ${limit}
      `;

      return tombstones.map((t) => ({
        id: t.id,
        title: t.title,
        story: t.story,
        burialStyle: t.burialStyle as any,
        anonymousName: t.anonymousName,
        respectCount: t.respectCount,
        hashtags: t.hashtags || [],
      }));
    }

    // Fallback: ILIKE 검색
    const tombstones = await this.prisma.tombstone.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { story: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { respectCount: 'desc' },
      take: limit,
      select: {
        id: true,
        title: true,
        story: true,
        burialStyle: true,
        anonymousName: true,
        respectCount: true,
        hashtags: true,
      },
    });

    return tombstones.map((t) => ({
      id: t.id,
      title: t.title,
      story: t.story,
      burialStyle: t.burialStyle,
      anonymousName: t.anonymousName,
      respectCount: t.respectCount,
      hashtags: t.hashtags,
    }));
  }
}
