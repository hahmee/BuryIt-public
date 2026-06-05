import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';

import { RedisService } from '../redis';
import { TrendingTombstone } from './models/trending-tombstone.model';

@Injectable()
export class HashtagsService {
  private readonly logger = new Logger(HashtagsService.name);
  private readonly CACHE_TTL_SECONDS = 60; // 1분 (더 실시간에 가깝게)

  // 복합 스코어 가중치
  private readonly WEIGHTS = {
    velocity: 0.4, // 급상승
    popularity: 0.3, // 전체 인기도
    recency: 0.3, // 최신성
  };

  constructor(private prisma: PrismaService, private redis: RedisService) {}

  /**
   * 트렌딩 해시태그 조회 (복합 스코어 알고리즘)
   * Redis 1분 캐싱 적용
   */
  async getTrending(limit = 10): Promise<{ tag: string; count: number }[]> {
    const cacheKey = `trending:hashtags:${limit}`;

    // Redis 캐시 확인
    const cached = await this.redis.get<{ tag: string; count: number }[]>(
      cacheKey,
    );
    if (cached) {
      this.logger.debug(`Redis cache hit (key: ${cacheKey})`);
      return cached;
    }

    this.logger.debug(`Redis cache miss, querying DB (key: ${cacheKey})`);

    // 복합 스코어 알고리즘
    let data = await this.computeTrendingWithCompositeScore(limit);

    // 데이터가 부족하면 인기순으로 폴백
    if (data.length < limit) {
      this.logger.debug(
        `Only ${data.length} trending, adding popular hashtags`,
      );
      const existingTags = new Set(data.map((d) => d.tag));
      const popular = await this.getPopularHashtags(limit);
      const additional = popular.filter((p) => !existingTags.has(p.tag));
      data = [...data, ...additional].slice(0, limit);
    }

    // Redis 캐시 저장 (1분 TTL)
    await this.redis.set(cacheKey, data, this.CACHE_TTL_SECONDS);

    return data;
  }

  /**
   * 복합 스코어 트렌딩 계산
   * score = velocity × 0.4 + popularity × 0.3 + recency × 0.3
   */
  private async computeTrendingWithCompositeScore(
    limit: number,
  ): Promise<{ tag: string; count: number }[]> {
    const now = Date.now();

    // 활동이 적으면 시간 윈도우 확장 (1시간 → 24시간)
    const recentWindow = await this.determineTimeWindow(now);
    const recentCutoff = new Date(now - recentWindow);
    const previousCutoff = new Date(now - recentWindow * 7); // 이전 기간

    this.logger.debug(`Using time window: ${recentWindow / (60 * 60 * 1000)}h`);

    // 최근 사용량 (Ascended 제외)
    const recentResults = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        createdAt: { gte: recentCutoff },
        tombstone: { isAscended: false },
      },
      _count: { hashtagId: true },
    });

    if (recentResults.length === 0) {
      return [];
    }

    // 이전 기간 사용량 (Ascended 제외)
    const previousResults = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        createdAt: { gte: previousCutoff, lt: recentCutoff },
        tombstone: { isAscended: false },
      },
      _count: { hashtagId: true },
    });

    const previousMap = new Map(
      previousResults.map((r) => [r.hashtagId, r._count.hashtagId]),
    );

    // 해시태그 정보 (usageCount, updatedAt) 조회
    const hashtagIds = recentResults.map((r) => r.hashtagId);
    const hashtags = await this.prisma.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: { id: true, name: true, usageCount: true },
    });

    const hashtagMap = new Map(hashtags.map((h) => [h.id, h]));

    // 정규화용 최대값 계산
    const maxUsageCount = Math.max(...hashtags.map((h) => h.usageCount), 1);
    const maxRecentCount = Math.max(
      ...recentResults.map((r) => r._count.hashtagId),
      1,
    );

    // 복합 스코어 계산
    const scores = recentResults.map((r) => {
      const hashtag = hashtagMap.get(r.hashtagId);
      if (!hashtag) return null;

      const recentCount = r._count.hashtagId;
      const previousCount = previousMap.get(r.hashtagId) || 0;
      const previousAvg = previousCount / 6 || 0.1;

      // 1. Velocity (급상승) - 0~1 정규화
      const velocity = Math.min(recentCount / previousAvg, 10) / 10;

      // 2. Popularity (전체 인기도) - 0~1 정규화
      const popularity = hashtag.usageCount / maxUsageCount;

      // 3. Recency (최신성) - 최근 사용량 기반, 0~1 정규화
      const recency = recentCount / maxRecentCount;

      // 복합 스코어
      const score =
        velocity * this.WEIGHTS.velocity +
        popularity * this.WEIGHTS.popularity +
        recency * this.WEIGHTS.recency;

      return {
        hashtagId: r.hashtagId,
        tag: hashtag.name,
        count: recentCount,
        score,
        // 디버그용
        _velocity: velocity,
        _popularity: popularity,
        _recency: recency,
      };
    });

    // null 제거 및 스코어 순 정렬
    const validScores = scores.filter((s) => s !== null);
    validScores.sort((a, b) => b.score - a.score);

    return validScores.slice(0, limit).map((s) => ({
      tag: s.tag,
      count: s.count,
    }));
  }

  /**
   * 활동량에 따른 시간 윈도우 결정
   * 활동 적으면 24시간, 많으면 1시간
   */
  private async determineTimeWindow(now: number): Promise<number> {
    const oneHour = 60 * 60 * 1000;
    const oneHourAgo = new Date(now - oneHour);

    // 최근 1시간 활동량 체크 (Ascended 제외)
    const recentCount = await this.prisma.tombstoneHashtag.count({
      where: {
        createdAt: { gte: oneHourAgo },
        tombstone: { isAscended: false },
      },
    });

    // 5개 미만이면 24시간으로 확장
    if (recentCount < 5) {
      return 24 * oneHour;
    }
    // 20개 미만이면 6시간
    if (recentCount < 20) {
      return 6 * oneHour;
    }
    // 충분하면 1시간
    return oneHour;
  }

  /**
   * 전체 인기 해시태그 (Ascended 제외한 실제 카운트 기준)
   */
  private async getPopularHashtags(
    limit: number,
  ): Promise<{ tag: string; count: number }[]> {
    // Ascended 제외한 실제 사용량 계산
    const results = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        tombstone: { isAscended: false },
      },
      _count: { hashtagId: true },
      orderBy: { _count: { hashtagId: 'desc' } },
      take: limit,
    });

    const hashtagIds = results.map((r) => r.hashtagId);
    const hashtags = await this.prisma.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: { id: true, name: true },
    });

    const hashtagMap = new Map(hashtags.map((h) => [h.id, h.name]));

    return results.map((r) => ({
      tag: hashtagMap.get(r.hashtagId) || '',
      count: r._count.hashtagId,
    }));
  }

  /**
   * 트렌딩 캐시 무효화 (새 묘비 생성 시 호출)
   */
  async invalidateTrendingCache() {
    await this.redis.delByPattern('trending:*');
    this.logger.debug('Redis trending cache invalidated');
  }

  // =============================
  // 아래는 기존 메서드들 (변경 없음)
  // =============================

  /**
   * 해시태그 검색 (자동완성용)
   * name 컬럼 인덱스 활용
   */
  async search(query: string, limit = 10): Promise<string[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const normalizedQuery = query.toLowerCase();

    // DB에서 직접 검색 (인덱스 활용)
    const hashtags = await this.prisma.hashtag.findMany({
      where: {
        name: { contains: normalizedQuery },
      },
      orderBy: { usageCount: 'desc' }, // 인기순 정렬
      take: limit,
      select: { name: true },
    });

    return hashtags.map((h) => h.name);
  }

  /**
   * 해시태그 생성 또는 업데이트 (upsert)
   * 새 해시태그면 생성, 기존이면 usageCount 증가
   */
  async upsertHashtag(name: string) {
    const normalizedName = name.toLowerCase().trim();

    return this.prisma.hashtag.upsert({
      where: { name: normalizedName },
      create: { name: normalizedName, usageCount: 1 },
      update: { usageCount: { increment: 1 } },
    });
  }

  /**
   * 해시태그 사용 횟수 감소
   */
  async decrementUsageCount(name: string) {
    const normalizedName = name.toLowerCase().trim();

    await this.prisma.hashtag.updateMany({
      where: { name: normalizedName, usageCount: { gt: 0 } },
      data: { usageCount: { decrement: 1 } },
    });
  }

  /**
   * Tombstone에 해시태그 연결 (배치 최적화)
   *
   * 기존: 2N 쿼리 (N개 해시태그 → N번 upsert + N번 연결)
   * 개선: 4-5 쿼리 (고정)
   *   1. 기존 해시태그 조회
   *   2. 새 해시태그 생성 (createMany)
   *   3. 기존 해시태그 usageCount 업데이트
   *   4. 전체 해시태그 ID 조회
   *   5. 연결 생성 (createMany)
   */
  async linkHashtagsToTombstone(tombstoneId: string, hashtags: string[]) {
    if (hashtags.length === 0) return;

    // 해시태그 이름 정규화
    const normalizedTags = hashtags.map((tag) => tag.toLowerCase().trim());
    const uniqueTags = [...new Set(normalizedTags)];

    await this.prisma.$transaction(async (tx) => {
      // 1. 기존 해시태그 조회
      const existingHashtags = await tx.hashtag.findMany({
        where: { name: { in: uniqueTags } },
        select: { id: true, name: true },
      });

      const existingNames = new Set(existingHashtags.map((h) => h.name));
      const newTags = uniqueTags.filter((tag) => !existingNames.has(tag));

      // 2. 새 해시태그 생성 (있으면 한 번에)
      if (newTags.length > 0) {
        await tx.hashtag.createMany({
          data: newTags.map((name) => ({
            name,
            usageCount: 1,
          })),
          skipDuplicates: true,
        });
      }

      // 3. 기존 해시태그 usageCount 증가 (있으면)
      if (existingHashtags.length > 0) {
        await tx.hashtag.updateMany({
          where: { id: { in: existingHashtags.map((h) => h.id) } },
          data: { usageCount: { increment: 1 } },
        });
      }

      // 4. 전체 해시태그 ID 조회 (새로 생성된 것 포함)
      const allHashtags = await tx.hashtag.findMany({
        where: { name: { in: uniqueTags } },
        select: { id: true },
      });

      // 5. TombstoneHashtag 연결 생성
      await tx.tombstoneHashtag.createMany({
        data: allHashtags.map((h) => ({
          tombstoneId,
          hashtagId: h.id,
        })),
        skipDuplicates: true,
      });
    });
  }

  /**
   * Tombstone의 해시태그 연결 해제 (배치 최적화)
   */
  async unlinkHashtagsFromTombstone(tombstoneId: string) {
    // 기존 연결된 해시태그 조회
    const links = await this.prisma.tombstoneHashtag.findMany({
      where: { tombstoneId },
      include: { hashtag: true },
    });

    if (links.length === 0) return;

    // 연결 삭제
    await this.prisma.tombstoneHashtag.deleteMany({
      where: { tombstoneId },
    });

    // usageCount 감소 (병렬 처리)
    await Promise.all(
      links.map((link) => this.decrementUsageCount(link.hashtag.name)),
    );
  }

  // =============================
  // 트렌딩 묘비
  // =============================

  /**
   * 트렌딩 해시태그가 달린 인기 묘비
   */
  async getTrendingTombstones(limit = 5): Promise<TrendingTombstone[]> {
    const cacheKey = `trending:tombstones:${limit}`;

    const cached = await this.redis.get<TrendingTombstone[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // 트렌딩 해시태그 가져오기
    const trendingTags = await this.getTrending(10);
    if (trendingTags.length === 0) {
      return [];
    }

    const tagNames = trendingTags.map((t) => t.tag);

    // 트렌딩 태그가 달린 묘비 중 인기순 (Ascended 제외)
    const tombstones = await this.prisma.tombstone.findMany({
      where: {
        isAscended: false,
        tombstoneHashtags: {
          some: {
            hashtag: {
              name: { in: tagNames },
            },
          },
        },
      },
      orderBy: { respectCount: 'desc' },
      take: limit,
      include: {
        tombstoneHashtags: {
          include: { hashtag: true },
        },
      },
    });

    const result = tombstones.map((t) => ({
      id: t.id,
      title: t.title,
      story: t.story,
      anonymousName: t.anonymousName,
      burialStyle: t.burialStyle,
      respectCount: t.respectCount,
      hashtags: t.tombstoneHashtags.map((h) => h.hashtag.name),
      createdAt: t.createdAt,
    }));

    await this.redis.set(cacheKey, result, this.CACHE_TTL_SECONDS);
    return result;
  }

  // =============================
  // 위치 기반 트렌딩
  // =============================

  /**
   * 특정 국가의 트렌딩 해시태그
   */
  async getTrendingByCountry(
    country: string,
    limit = 10,
  ): Promise<{ tag: string; count: number }[]> {
    const cacheKey = `trending:country:${country}:${limit}`;

    const cached = await this.redis.get<{ tag: string; count: number }[]>(
      cacheKey,
    );
    if (cached) {
      return cached;
    }

    const oneHourAgo = new Date(Date.now() - 1 * 60 * 60 * 1000);

    // 해당 국가의 묘비에 달린 해시태그 (Ascended 제외)
    const results = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        createdAt: { gte: oneHourAgo },
        tombstone: {
          country: country,
          isAscended: false,
        },
      },
      _count: { hashtagId: true },
      orderBy: { _count: { hashtagId: 'desc' } },
      take: limit,
    });

    const hashtagIds = results.map((r) => r.hashtagId);
    const hashtags = await this.prisma.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: { id: true, name: true },
    });

    const hashtagMap = new Map(hashtags.map((h) => [h.id, h.name]));

    const data = results.map((r) => ({
      tag: hashtagMap.get(r.hashtagId) || '',
      count: r._count.hashtagId,
    }));

    await this.redis.set(cacheKey, data, this.CACHE_TTL_SECONDS);
    return data;
  }

  // =============================
  // 카테고리 기반 트렌딩
  // =============================

  // 미리 정의된 카테고리
  private readonly CATEGORIES: Record<string, string[]> = {
    연애: ['연애', '이별', '짝사랑', '썸', '결혼', '데이트', '고백', '첫사랑'],
    직장: ['직장', '회사', '퇴사', '이직', '상사', '야근', '면접', '취업'],
    학교: ['학교', '시험', '수능', '대학', '학점', '과제', '졸업', '유급'],
    가족: ['가족', '부모', '형제', '자매', '친척', '명절'],
    친구: ['친구', '우정', '배신', '절교', '소원'],
    건강: ['건강', '다이어트', '운동', '병원', '수술', '질병'],
    돈: ['돈', '투자', '주식', '코인', '빚', '대출', '파산', '도박'],
    꿈: ['꿈', '목표', '실패', '포기', '도전', '창업'],
  };

  /**
   * 사용 가능한 카테고리 목록
   */
  getCategories(): string[] {
    return Object.keys(this.CATEGORIES);
  }

  /**
   * 카테고리별 트렌딩 해시태그
   */
  async getTrendingByCategory(
    category: string,
    limit = 10,
  ): Promise<{ tag: string; count: number }[]> {
    const categoryTags = this.CATEGORIES[category];
    if (!categoryTags) {
      return [];
    }

    const cacheKey = `trending:category:${category}:${limit}`;

    const cached = await this.redis.get<{ tag: string; count: number }[]>(
      cacheKey,
    );
    if (cached) {
      return cached;
    }

    const oneHourAgo = new Date(Date.now() - 1 * 60 * 60 * 1000);

    // 카테고리에 해당하는 해시태그만 필터링 (Ascended 제외)
    const results = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        createdAt: { gte: oneHourAgo },
        hashtag: {
          name: { in: categoryTags },
        },
        tombstone: { isAscended: false },
      },
      _count: { hashtagId: true },
      orderBy: { _count: { hashtagId: 'desc' } },
      take: limit,
    });

    const hashtagIds = results.map((r) => r.hashtagId);
    const hashtags = await this.prisma.hashtag.findMany({
      where: { id: { in: hashtagIds } },
      select: { id: true, name: true },
    });

    const hashtagMap = new Map(hashtags.map((h) => [h.id, h.name]));

    const data = results.map((r) => ({
      tag: hashtagMap.get(r.hashtagId) || '',
      count: r._count.hashtagId,
    }));

    await this.redis.set(cacheKey, data, this.CACHE_TTL_SECONDS);
    return data;
  }
}
