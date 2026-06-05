import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Tombstone, TombstoneCategory } from '@prisma/client';
import { PrismaService } from 'nestjs-prisma';

import {
  generateAnonymousName,
  generateAnonymousIcon,
} from '../common/utils/anonymous-name.util';
import { ConstellationsService } from '../constellations/constellations.service';
import { StarsService } from '../stars/stars.service';
import {
  calculateHotScore,
  calculateVelocity,
  DEFAULT_HOT_CONFIG,
  getHoursAgo,
  getHoursSince,
} from '../common/utils/hot-score.util';
import { buildPaginatedResponse } from '../common/utils/pagination.util';
import { HashtagsService } from '../hashtags/hashtags.service';
import { PlacesService } from '../places/places.service';
import { RedisService } from '../redis';
import { EmbeddingService } from '../embedding';
import { CreateTombstoneInput } from './dto/create-tombstone.input';
import {
  AscendedSortField,
  BoundsInput,
  MyTombstoneFilterInput,
  SortDirection,
  TombstoneFilterInput,
  TombstoneSortField,
  TombstoneSortInput,
} from './dto/tombstone-filter.input';
import { UpdateTombstoneInput } from './dto/update-tombstone.input';
import {
  HotCity,
  HotCountry,
  HotPeriod,
  HotPlace,
} from './models/map-aggregation.model';

@Injectable()
export class TombstonesService {
  private readonly logger = new Logger(TombstonesService.name);
  private readonly CACHE_TTL = 3 * 60; // 3분
  private readonly DAILY_BURIAL_LIMIT = 5; // 하루 최대 burial 수

  constructor(
    private prisma: PrismaService,
    private hashtagsService: HashtagsService,
    private placesService: PlacesService,
    private redis: RedisService,
    private embeddingService: EmbeddingService,
    @Inject(forwardRef(() => ConstellationsService))
    private constellationsService: ConstellationsService,
    @Inject(forwardRef(() => StarsService))
    private starsService: StarsService,
  ) {}

  // =============================
  // Private Helpers
  // =============================

  /**
   * Rate limiting: 하루 최대 burial 개수 확인
   * Redis 기반으로 구현 (자정에 자동 리셋)
   */
  private async checkDailyBurialLimit(userId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const cacheKey = `burial:daily:${userId}:${today}`;

    const currentCount = await this.redis.get<number>(cacheKey);

    if (currentCount !== null && currentCount >= this.DAILY_BURIAL_LIMIT) {
      this.logger.warn(
        `User ${userId} exceeded daily burial limit (${currentCount}/${this.DAILY_BURIAL_LIMIT})`,
      );
      throw new BadRequestException(
        `You've reached the daily limit of ${this.DAILY_BURIAL_LIMIT} burials. Come back tomorrow!`,
      );
    }
  }

  /**
   * Rate limiting: burial 카운트 증가
   */
  private async incrementDailyBurialCount(userId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const cacheKey = `burial:daily:${userId}:${today}`;

    const currentCount = (await this.redis.get<number>(cacheKey)) ?? 0;
    // 자정까지 남은 시간 계산 (TTL)
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const ttlSeconds = Math.ceil((midnight.getTime() - now.getTime()) / 1000);

    await this.redis.set(cacheKey, currentCount + 1, ttlSeconds);
  }

  /**
   * 공통 필터 조건 빌더
   * findMany, findHot, findRising에서 공통 사용
   */
  private buildWhereClause(
    filter?: TombstoneFilterInput,
    extraConditions?: Prisma.TombstoneWhereInput,
  ): Prisma.TombstoneWhereInput {
    const where: Prisma.TombstoneWhereInput = { ...extraConditions };

    if (filter?.hashtag) {
      where.hashtags = { has: filter.hashtag };
    }
    if (filter?.country) {
      where.country = filter.country;
    }
    if (filter?.isAscended !== undefined) {
      where.isAscended = filter.isAscended;
    }
    if (filter?.category) {
      where.category = filter.category as TombstoneCategory;
    }
    if (filter?.search) {
      where.OR = [
        { title: { contains: filter.search, mode: 'insensitive' } },
        { story: { contains: filter.search, mode: 'insensitive' } },
        {
          tombstoneHashtags: {
            some: {
              hashtag: {
                name: { contains: filter.search, mode: 'insensitive' },
              },
            },
          },
        },
      ];
    }
    if (filter?.bounds) {
      const { northEast, southWest } = filter.bounds;
      where.latitude = { gte: southWest.lat, lte: northEast.lat };
      where.longitude = { gte: southWest.lng, lte: northEast.lng };
    }
    if (filter?.placeId) {
      where.placeId = filter.placeId;
    }

    return where;
  }

  async create(userId: string, input: CreateTombstoneInput) {
    // Rate limiting: 하루 최대 DAILY_BURIAL_LIMIT개
    await this.checkDailyBurialLimit(userId);

    // 익명 정체성 생성 (글쓴이용)
    const anonymousName = generateAnonymousName();
    const anonymousIcon = generateAnonymousIcon();
    const hashtags = input.hashtags || [];

    // Tombstone 생성
    const tombstone = await this.prisma.tombstone.create({
      data: {
        title: input.title,
        story: input.story,
        deathDate: input.deathDate,
        birthDate: input.birthDate,
        burialStyle: input.burialStyle,
        category: input.category,
        anonymousName, // 하위 호환용 유지
        icon: anonymousIcon,
        imageUrl: input.imageUrl,
        hashtags, // 배열도 유지 (하위 호환)
        locationName: input.location?.name,
        latitude: input.location?.lat,
        longitude: input.location?.lng,
        continent: input.location?.continent,
        country: input.location?.country,
        state: input.location?.state,
        city: input.location?.city,
        district: input.location?.district,
        postcode: input.location?.postcode,
        address: input.location?.address,
        // Place 타입 정보 (denormalized)
        placeTypes: input.location?.placeTypes || [],
        placePrimaryType: input.location?.placePrimaryType,
        authorId: userId,
      },
    });

    // 글쓴이 participant 생성 (익명 정체성 저장)
    await this.prisma.tombstoneParticipant.create({
      data: {
        userId,
        tombstoneId: tombstone.id,
        nickname: anonymousName,
        icon: anonymousIcon,
        isAuthor: true,
      },
    });

    // Hashtag 테이블에 연결
    if (hashtags.length > 0) {
      await this.hashtagsService.linkHashtagsToTombstone(
        tombstone.id,
        hashtags,
      );
      // 트렌딩 캐시 무효화
      await this.hashtagsService.invalidateTrendingCache();
    }

    // Place 연결 (googlePlaceId가 있는 경우)
    if (input.location?.googlePlaceId) {
      await this.placesService.linkPlaceToTombstone(tombstone.id, {
        googlePlaceId: input.location.googlePlaceId,
        name: input.location.placeName || input.location.name,
        nameEn: input.location.placeNameEn,
        types: input.location.placeTypes,
        primaryType: input.location.placePrimaryType,
        latitude: input.location.lat,
        longitude: input.location.lng,
        address: input.location.address,
        country: input.location.country,
        state: input.location.state,
        city: input.location.city,
        district: input.location.district,
        postcode: input.location.postcode,
      });
    }

    // Rate limiting: 성공 후 카운트 증가
    await this.incrementDailyBurialCount(userId);

    // 임베딩 생성 (비동기, 응답 블로킹 안 함)
    this.generateAndSaveEmbedding(tombstone.id, input.title, input.story, hashtags)
      .catch((err) => this.logger.error(`Failed to generate embedding for ${tombstone.id}:`, err));

    return tombstone;
  }

  /**
   * 임베딩 생성 및 저장 (백그라운드 처리)
   */
  private async generateAndSaveEmbedding(
    tombstoneId: string,
    title: string,
    story: string,
    hashtags: string[],
  ): Promise<void> {
    const text = this.embeddingService.createEmbeddingText(title, story, hashtags);
    const embedding = await this.embeddingService.generateEmbedding(text);

    if (embedding) {
      await this.embeddingService.saveEmbedding(tombstoneId, embedding);
      this.logger.debug(`Embedding saved for tombstone ${tombstoneId}`);
    }
  }

  async findOne(id: string) {
    const tombstone = await this.prisma.tombstone.findUnique({
      where: { id },
    });

    if (!tombstone) {
      throw new NotFoundException('Tombstone not found');
    }

    return tombstone;
  }

  /**
   * 유사한 묘비 찾기 (RAG용)
   */
  async findSimilar(tombstoneId: string, limit: number = 5) {
    return this.embeddingService.findSimilar(tombstoneId, limit);
  }

  /**
   * 유사한 경험을 가진 사람 수 카운트 (RAG용)
   * threshold: 0.4 = 40% 이상 유사한 것만 카운트
   */
  async countSimilar(tombstoneId: string, threshold: number = 0.4) {
    // 먼저 해당 묘비의 임베딩 가져오기
    const result = await this.prisma.$queryRawUnsafe<Array<{ embedding: string }>>(
      `SELECT embedding::text FROM "Tombstone" WHERE id = $1 AND embedding IS NOT NULL`,
      tombstoneId,
    );

    if (!result[0]?.embedding) {
      return 0;
    }

    // 문자열을 숫자 배열로 변환
    const embeddingStr = result[0].embedding;
    const embedding = embeddingStr
      .replace('[', '')
      .replace(']', '')
      .split(',')
      .map(Number);

    return this.embeddingService.countSimilar(embedding, threshold, tombstoneId);
  }

  /**
   * AI 생성 데이터 저장 (위로 메시지, 비슷한 사람 수)
   */
  async saveAiData(
    tombstoneId: string,
    userId: string,
    aiComfortMessage: string,
    similarCountSnapshot?: number,
  ): Promise<Tombstone> {
    // 본인 묘비인지 확인
    const tombstone = await this.prisma.tombstone.findUnique({
      where: { id: tombstoneId },
      select: { authorId: true, aiComfortMessage: true },
    });

    if (!tombstone) {
      throw new NotFoundException('Tombstone not found');
    }

    if (tombstone.authorId !== userId) {
      throw new ForbiddenException('Not authorized to update this tombstone');
    }

    // 이미 저장되어 있으면 스킵 (중복 저장 방지)
    if (tombstone.aiComfortMessage) {
      return this.prisma.tombstone.findUnique({ where: { id: tombstoneId } });
    }

    return this.prisma.tombstone.update({
      where: { id: tombstoneId },
      data: {
        aiComfortMessage,
        similarCountSnapshot,
      },
    });
  }

  async getAuthor(authorId: string) {
    return this.prisma.user.findUnique({
      where: { id: authorId },
      select: { id: true, avatarUrl: true },
    });
  }

  async findMany(
    first: number,
    after?: string,
    filter?: TombstoneFilterInput,
    sort?: TombstoneSortInput,
  ) {
    // HOT이나 RISING은 별도 처리
    if (sort?.field === TombstoneSortField.HOT) {
      return this.findHot(first, after, filter);
    }
    if (sort?.field === TombstoneSortField.RISING) {
      return this.findRising(first, after, filter);
    }

    const where = this.buildWhereClause(filter);

    // 정렬
    let orderBy: Prisma.TombstoneOrderByWithRelationInput = {
      createdAt: 'desc',
    };

    if (sort) {
      switch (sort.field) {
        case TombstoneSortField.CREATED_AT:
          orderBy = {
            createdAt: sort.direction === SortDirection.ASC ? 'asc' : 'desc',
          };
          break;
        case TombstoneSortField.RESPECT_COUNT:
          orderBy = {
            respectCount: sort.direction === SortDirection.ASC ? 'asc' : 'desc',
          };
          break;
        case TombstoneSortField.RANDOM:
          // Random은 별도 처리 필요 (간단히 createdAt으로 대체)
          orderBy = { createdAt: 'desc' };
          break;
      }
    }

    const totalCount = await this.prisma.tombstone.count({ where });

    // Cursor-based pagination
    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    const tombstones = await this.prisma.tombstone.findMany({
      where,
      orderBy,
      take: first,
      skip,
      cursor,
    });

    return buildPaginatedResponse({
      items: tombstones,
      first,
      after,
      totalCount,
      getCursor: (t) => t.id,
    });
  }

  // =============================
  // Hot Score (화제순)
  // =============================

  /**
   * Hot 정렬 (미리 계산된 hotScore 컬럼 사용)
   *
   * 점수는 toggleRespect/addComment 시 실시간 업데이트됨
   * Cron으로 주기적 전체 재계산도 함
   *
   * 기존 방식: 매 요청마다 SQL로 계산 → 100-500ms
   * 현재 방식: ORDER BY hotScore DESC → 1-5ms
   */
  private async findHot(
    first: number,
    after?: string,
    filter?: TombstoneFilterInput,
  ) {
    const where = this.buildWhereClause(filter);
    const totalCount = await this.prisma.tombstone.count({ where });

    // Cursor-based pagination
    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    // ORDER BY hotScore DESC (미리 계산된 값 사용)
    const tombstones = await this.prisma.tombstone.findMany({
      where,
      orderBy: { hotScore: 'desc' },
      take: first,
      skip,
      cursor,
    });

    return buildPaginatedResponse({
      items: tombstones,
      first,
      after,
      totalCount,
      getCursor: (t) => t.id,
    });
  }

  // =============================
  // Rising (급상승)
  // =============================

  /**
   * Rising 정렬 (미리 계산된 risingScore 컬럼 사용)
   *
   * 점수는 toggleRespect 시 실시간 업데이트됨
   * Cron으로 주기적 전체 재계산도 함
   *
   * risingScore = recentRespects / previousAverage (velocity)
   */
  private async findRising(
    first: number,
    after?: string,
    filter?: TombstoneFilterInput,
  ) {
    // rising은 최근 활동 있는 것만
    const where = this.buildWhereClause(filter, { risingScore: { gt: 0 } });
    const totalCount = await this.prisma.tombstone.count({ where });

    // Cursor-based pagination
    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    // ORDER BY risingScore DESC (미리 계산된 값 사용)
    const tombstones = await this.prisma.tombstone.findMany({
      where,
      orderBy: { risingScore: 'desc' },
      take: first,
      skip,
      cursor,
    });

    return buildPaginatedResponse({
      items: tombstones,
      first,
      after,
      totalCount,
      getCursor: (t) => t.id,
    });
  }

  /**
   * 캐시 키 생성 (키 정렬로 일관성 보장)
   */
  private buildCacheKey(
    prefix: string,
    first: number,
    after?: string,
    filter?: TombstoneFilterInput,
  ): string {
    const filterKey = filter
      ? Object.keys(filter)
          .sort()
          .filter((k) => filter[k] !== undefined)
          .map((k) => `${k}:${filter[k]}`)
          .join('|')
      : '';
    return `${prefix}:tombstones:${first}:${after || 'start'}:${filterKey}`;
  }

  /**
   * ID 목록으로 페이지네이션 응답 생성 (캐시된 ID 목록용)
   */
  private async buildPaginatedResponseFromIds(
    tombstoneIds: string[],
    first: number,
    after?: string,
  ) {
    // after 커서 처리
    let startIndex = 0;
    if (after) {
      const afterIndex = tombstoneIds.indexOf(after);
      if (afterIndex !== -1) {
        startIndex = afterIndex + 1;
      }
    }

    const paginatedIds = tombstoneIds.slice(startIndex, startIndex + first);

    if (paginatedIds.length === 0) {
      return {
        edges: [],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: !!after,
          startCursor: null,
          endCursor: null,
        },
        totalCount: tombstoneIds.length,
      };
    }

    // 순서 유지하며 조회
    const tombstones = await this.prisma.tombstone.findMany({
      where: { id: { in: paginatedIds } },
    });

    // 원래 순서대로 정렬
    const tombstoneMap = new Map(tombstones.map((t) => [t.id, t]));
    const orderedTombstones = paginatedIds
      .map((id) => tombstoneMap.get(id))
      .filter((t): t is Tombstone => t !== undefined);

    const edges = orderedTombstones.map((tombstone) => ({
      node: tombstone,
      cursor: tombstone.id,
    }));

    return {
      edges,
      pageInfo: {
        hasNextPage: startIndex + first < tombstoneIds.length,
        hasPreviousPage: !!after,
        startCursor: edges[0]?.cursor,
        endCursor: edges[edges.length - 1]?.cursor,
      },
      totalCount: tombstoneIds.length,
    };
  }

  async findMyTombstones(
    userId: string,
    first: number,
    after?: string,
    filter?: MyTombstoneFilterInput,
  ) {
    const where: Prisma.TombstoneWhereInput = {
      authorId: userId,
    };

    if (filter?.isAscended !== undefined) {
      where.isAscended = filter.isAscended;
    }

    const totalCount = await this.prisma.tombstone.count({ where });

    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    const tombstones = await this.prisma.tombstone.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: first,
      skip,
      cursor,
    });

    return buildPaginatedResponse({
      items: tombstones,
      first,
      after,
      totalCount,
      getCursor: (t) => t.id,
    });
  }

  async findAscended(
    first: number,
    after?: string,
    sortField?: AscendedSortField,
    minRespectCount?: number,
    userId?: string, // 본인 별은 minRespectCount 무시하고 항상 포함
  ) {
    const orderBy: Prisma.TombstoneOrderByWithRelationInput =
      sortField === AscendedSortField.RESPECT_COUNT
        ? { respectCount: 'desc' }
        : { ascendedAt: 'desc' };

    // 필터 조건: 본인 별은 항상 포함, 다른 사람 별은 minRespectCount 적용
    let where: Prisma.TombstoneWhereInput = { isAscended: true };

    if (minRespectCount !== undefined && minRespectCount > 0) {
      if (userId) {
        // 로그인 상태: 본인 별 OR minRespectCount 이상
        where = {
          isAscended: true,
          OR: [
            { authorId: userId }, // 본인 별은 항상
            { respectCount: { gte: minRespectCount } }, // 다른 사람 별은 필터 적용
          ],
        };
      } else {
        // 비로그인: minRespectCount 필터만
        where = {
          isAscended: true,
          respectCount: { gte: minRespectCount },
        };
      }
    }
    const totalCount = await this.prisma.tombstone.count({ where });

    const cursor = after ? { id: after } : undefined;
    const skip = after ? 1 : 0;

    // 본인 별은 별도로 먼저 가져오기 (pagination/limit 무시)
    let myTombstones: Tombstone[] = [];
    if (userId && !after) {
      // 첫 페이지일 때만 본인 별 추가
      myTombstones = await this.prisma.tombstone.findMany({
        where: { authorId: userId, isAscended: true },
        orderBy: { ascendedAt: 'desc' },
      });
    }

    // 다른 사람 별 가져오기 (본인 별 제외)
    const otherWhere: Prisma.TombstoneWhereInput = {
      isAscended: true,
      ...(userId && { NOT: { authorId: userId } }),
      ...(minRespectCount !== undefined &&
        minRespectCount > 0 && {
          respectCount: { gte: minRespectCount },
        }),
    };

    const otherTombstones = await this.prisma.tombstone.findMany({
      where: otherWhere,
      orderBy,
      take: Math.max(0, first - myTombstones.length), // 본인 별 개수만큼 빼기
      skip,
      cursor,
    });

    // 본인 별 + 다른 사람 별 합치기
    const tombstones = [...myTombstones, ...otherTombstones];

    return buildPaginatedResponse({
      items: tombstones,
      first,
      after,
      totalCount,
      getCursor: (t) => t.id,
    });
  }

  async findByLocation(bounds: BoundsInput, limit: number) {
    return this.prisma.tombstone.findMany({
      where: {
        latitude: {
          gte: bounds.southWest.lat,
          lte: bounds.northEast.lat,
        },
        longitude: {
          gte: bounds.southWest.lng,
          lte: bounds.northEast.lng,
        },
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, userId: string, input: UpdateTombstoneInput) {
    const tombstone = await this.findOne(id);

    if (tombstone.authorId !== userId) {
      throw new ForbiddenException('You can only update your own tombstones');
    }

    // 해시태그가 변경되었으면 연결 업데이트
    if (input.hashtags !== undefined) {
      // 기존 연결 삭제
      await this.hashtagsService.unlinkHashtagsFromTombstone(id);
      // 새 해시태그 연결
      if (input.hashtags.length > 0) {
        await this.hashtagsService.linkHashtagsToTombstone(id, input.hashtags);
      }
      // 트렌딩 캐시 무효화
      await this.hashtagsService.invalidateTrendingCache();
    }

    return this.prisma.tombstone.update({
      where: { id },
      data: {
        title: input.title,
        story: input.story,
        hashtags: input.hashtags, // 배열도 유지 (하위 호환)
        imageUrl: input.imageUrl,
        deathDate: input.deathDate,
        birthDate: input.birthDate,
        burialStyle: input.burialStyle,
        category: input.category,
        locationName: input.location?.name,
        latitude: input.location?.lat,
        longitude: input.location?.lng,
        continent: input.location?.continent,
        country: input.location?.country,
        state: input.location?.state,
        city: input.location?.city,
        district: input.location?.district,
        postcode: input.location?.postcode,
        address: input.location?.address,
      },
    });
  }

  async delete(id: string, userId: string) {
    const tombstone = await this.findOne(id);

    if (tombstone.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own tombstones');
    }

    // 해시태그 연결 해제 (usageCount 감소)
    await this.hashtagsService.unlinkHashtagsFromTombstone(id);

    // Place 통계 업데이트 (tombstoneCount 감소)
    if (tombstone.placeId) {
      await this.placesService.decrementTombstoneCount(tombstone.placeId);
    }

    // Tombstone 삭제 (TombstoneHashtag는 CASCADE로 자동 삭제)
    await this.prisma.tombstone.delete({ where: { id } });
    return true;
  }

  async ascend(id: string, userId: string, story?: string, imageUrl?: string) {
    const tombstone = await this.findOne(id);

    if (tombstone.authorId !== userId) {
      throw new ForbiddenException('You can only ascend your own tombstones');
    }

    if (tombstone.isAscended) {
      throw new ForbiddenException('This tombstone is already ascended');
    }

    const ascendedAt = new Date();

    // 1. 먼저 isAscended와 ascendedAt 업데이트
    await this.prisma.tombstone.update({
      where: { id },
      data: {
        isAscended: true,
        ascensionStory: story,
        ascensionImageUrl: imageUrl,
        ascendedAt,
      },
    });

    // 2. 별 위치 배정 (랜덤 좌표, 겹침 방지)
    try {
      await this.starsService.assignRandomPosition(id);
    } catch (error) {
      this.logger.error(
        `Failed to assign star position for tombstone ${id}: ${error.message}`,
      );
    }

    // 3. 업데이트된 데이터 다시 조회
    return this.prisma.tombstone.findUnique({ where: { id } });
  }

  // Respect 관련 메서드
  async toggleRespect(tombstoneId: string, userId: string) {
    const tombstone = await this.findOne(tombstoneId);

    const existingRespect = await this.prisma.respect.findUnique({
      where: {
        userId_tombstoneId: {
          userId,
          tombstoneId,
        },
      },
    });

    if (existingRespect) {
      // 이미 있으면 삭제 (트랜잭션으로 원자성 보장)
      await this.prisma.$transaction([
        this.prisma.respect.delete({
          where: { id: existingRespect.id },
        }),
        this.prisma.tombstone.update({
          where: { id: tombstoneId },
          data: { respectCount: { decrement: 1 } },
        }),
      ]);

      // Place totalRespects 업데이트
      if (tombstone.placeId) {
        await this.placesService.updateTotalRespects(tombstone.placeId, -1);
      }

      // hotScore 재계산 (비동기, 응답 블로킹 안함)
      this.updateHotScore(tombstoneId).catch((err) =>
        this.logger.error(`Failed to update hotScore: ${err.message}`),
      );

      return {
        tombstoneId,
        hasRespected: false,
        respectCount: tombstone.respectCount - 1,
      };
    } else {
      // 없으면 생성 (트랜잭션으로 원자성 보장)
      await this.prisma.$transaction([
        this.prisma.respect.create({
          data: {
            userId,
            tombstoneId,
          },
        }),
        this.prisma.tombstone.update({
          where: { id: tombstoneId },
          data: { respectCount: { increment: 1 } },
        }),
      ]);

      // Place totalRespects 업데이트
      if (tombstone.placeId) {
        await this.placesService.updateTotalRespects(tombstone.placeId, 1);
      }

      // hotScore 재계산 (비동기, 응답 블로킹 안함)
      this.updateHotScore(tombstoneId).catch((err) =>
        this.logger.error(`Failed to update hotScore: ${err.message}`),
      );

      return {
        tombstoneId,
        hasRespected: true,
        respectCount: tombstone.respectCount + 1,
      };
    }
  }

  async hasUserRespected(
    tombstoneId: string,
    userId: string,
  ): Promise<boolean> {
    const respect = await this.prisma.respect.findUnique({
      where: {
        userId_tombstoneId: {
          userId,
          tombstoneId,
        },
      },
    });
    return !!respect;
  }

  // =============================
  // Hot/Rising Score 업데이트
  // =============================

  /**
   * 개별 묘비의 hotScore + risingScore 재계산 및 저장
   * 헌화/댓글 추가 시 호출됨
   *
   * hotScore: (recentRespects × 3 + recentComments × 2) / (hours + 2)²
   * risingScore: recentRespects / previousAverage (velocity)
   */
  async updateHotScore(tombstoneId: string): Promise<void> {
    const oneHourAgo = getHoursAgo(1);
    const sevenHoursAgo = getHoursAgo(7);

    // 묘비 정보 + 최근 활동 조회
    const [tombstone, recentRespects, recentComments, previousRespects] =
      await Promise.all([
        this.prisma.tombstone.findUnique({
          where: { id: tombstoneId },
          select: { createdAt: true, respectCount: true },
        }),
        this.prisma.respect.count({
          where: { tombstoneId, createdAt: { gte: oneHourAgo } },
        }),
        this.prisma.comment.count({
          where: { tombstoneId, createdAt: { gte: oneHourAgo } },
        }),
        // 이전 6시간 (1~7시간 전) Respects
        this.prisma.respect.count({
          where: {
            tombstoneId,
            createdAt: { gte: sevenHoursAgo, lt: oneHourAgo },
          },
        }),
      ]);

    if (!tombstone) return;

    // Hot Score 계산
    const hotScore = calculateHotScore({
      recentRespects,
      recentComments,
      hoursSinceCreated: getHoursSince(tombstone.createdAt),
      totalRespects: tombstone.respectCount,
    });

    // Rising Score 계산 (velocity)
    const previousAverage = previousRespects / 6; // 6시간 평균
    const risingScore = calculateVelocity({
      recentCount: recentRespects,
      previousAverage,
    });

    // DB 업데이트
    await this.prisma.tombstone.update({
      where: { id: tombstoneId },
      data: {
        hotScore,
        risingScore,
        hotScoreUpdatedAt: new Date(),
      },
    });

    this.logger.debug(
      `Updated scores for ${tombstoneId}: hot=${hotScore.toFixed(
        2,
      )}, rising=${risingScore.toFixed(2)}`,
    );
  }

  /**
   * 전체 묘비의 hotScore + risingScore 재계산 (Cron용)
   *
   * 최근 24시간 내 활동이 있는 묘비만 업데이트 (효율성)
   * 오래된 묘비는 시간이 지나면 자연스럽게 점수가 낮아짐
   */
  async recalculateAllHotScores(): Promise<number> {
    const oneHourAgo = getHoursAgo(1);
    const sevenHoursAgo = getHoursAgo(7);
    const twentyFourHoursAgo = getHoursAgo(24);
    const now = new Date();

    // 24시간 내 활동 있는 묘비 ID 조회
    const activeTombstoneIds = await this.prisma.$queryRaw<
      Array<{ tombstoneId: string }>
    >`
      SELECT DISTINCT "tombstoneId" FROM (
        SELECT "tombstoneId" FROM "Respect" WHERE "createdAt" >= ${twentyFourHoursAgo}
        UNION
        SELECT "tombstoneId" FROM "Comment" WHERE "createdAt" >= ${twentyFourHoursAgo}
        UNION
        SELECT id as "tombstoneId" FROM "Tombstone" WHERE "createdAt" >= ${twentyFourHoursAgo}
      ) active
    `;

    const ids = activeTombstoneIds.map((r) => r.tombstoneId);

    if (ids.length === 0) {
      this.logger.debug('No active tombstones to recalculate');
      return 0;
    }

    const { respectWeight, commentWeight, decayBase, decayPower } =
      DEFAULT_HOT_CONFIG;

    // Raw SQL로 hotScore + risingScore 일괄 업데이트 (N+1 방지)
    await this.prisma.$executeRaw`
      WITH recent_respects AS (
        SELECT "tombstoneId", COUNT(*) as count
        FROM "Respect"
        WHERE "createdAt" >= ${oneHourAgo}
        GROUP BY "tombstoneId"
      ),
      recent_comments AS (
        SELECT "tombstoneId", COUNT(*) as count
        FROM "Comment"
        WHERE "createdAt" >= ${oneHourAgo}
        GROUP BY "tombstoneId"
      ),
      previous_respects AS (
        SELECT "tombstoneId", COUNT(*) as count
        FROM "Respect"
        WHERE "createdAt" >= ${sevenHoursAgo} AND "createdAt" < ${oneHourAgo}
        GROUP BY "tombstoneId"
      ),
      scores AS (
        SELECT
          t.id,
          -- Hot Score: (activity) / (time decay) + fallback
          (
            (COALESCE(r.count, 0) * ${respectWeight} + COALESCE(c.count, 0) * ${commentWeight})::float
            / POWER(EXTRACT(EPOCH FROM (${now}::timestamp - t."createdAt")) / 3600 + ${decayBase}, ${decayPower})
            + t."respectCount"::float / 1000
          ) as hot_score,
          -- Rising Score: recent / previous average (velocity)
          (
            COALESCE(r.count, 0)::float / GREATEST(COALESCE(p.count, 0)::float / 6.0, 0.1)
          ) as rising_score
        FROM "Tombstone" t
        LEFT JOIN recent_respects r ON r."tombstoneId" = t.id
        LEFT JOIN recent_comments c ON c."tombstoneId" = t.id
        LEFT JOIN previous_respects p ON p."tombstoneId" = t.id
        WHERE t.id = ANY(${ids})
      )
      UPDATE "Tombstone" t
      SET "hotScore" = s.hot_score,
          "risingScore" = s.rising_score,
          "hotScoreUpdatedAt" = ${now}
      FROM scores s
      WHERE t.id = s.id
    `;

    this.logger.log(
      `Recalculated hotScore + risingScore for ${ids.length} active tombstones`,
    );
    return ids.length;
  }

  // =============================
  // 지도용 집계 쿼리
  // =============================

  /**
   * 지도 마커용 전역 경량 데이터 조회
   * Airbnb 스타일로 초기 로드 시 마커를 빠르게 가져옴
   * 필드: id, lat, lng, burialStyle, respectCount, isAscended, hashtags, createdAt, placeTypes
   *
   * @param limit 최대 마커 수 (기본 5000, 최대 10000)
   */
  async findAllMarkers(limit = 5000) {
    // 최대 10000개로 제한 (클라이언트 클러스터링 성능 고려)
    const safeLimit = Math.min(limit, 10000);

    const tombstones = await this.prisma.tombstone.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        latitude: true,
        longitude: true,
        burialStyle: true,
        respectCount: true,
        isAscended: true,
        // 필터용 추가 필드
        hashtags: true,
        createdAt: true,
        placeTypes: true,
        placePrimaryType: true,
      },
      orderBy: { respectCount: 'desc' }, // 인기순으로 정렬하여 중요한 마커 우선
      take: safeLimit,
    });

    return tombstones.map((t) => ({
      id: t.id,
      lat: t.latitude ?? 0, // where 절에서 not null 필터링됨
      lng: t.longitude ?? 0, // where 절에서 not null 필터링됨
      burialStyle: t.burialStyle,
      respectCount: t.respectCount,
      isAscended: t.isAscended,
      // 필터용 추가 필드
      hashtags: t.hashtags || [],
      createdAt: t.createdAt,
      placeTypes: t.placeTypes || [],
      placePrimaryType: t.placePrimaryType,
    }));
  }

  /**
   * 국가별 묘비 수 집계 (줌 레벨 1-4)
   * 평균 좌표를 사용하여 국가 중심에 마커 표시
   */
  async countByCountry() {
    // Raw query로 평균 좌표와 count를 한 번에 계산
    const results = await this.prisma.$queryRaw<
      Array<{
        country: string;
        count: bigint;
        avg_lat: number;
        avg_lng: number;
      }>
    >`
      SELECT
        country,
        COUNT(*) as count,
        AVG(latitude) as avg_lat,
        AVG(longitude) as avg_lng
      FROM "Tombstone"
      WHERE country IS NOT NULL
        AND latitude IS NOT NULL
        AND longitude IS NOT NULL
      GROUP BY country
    `;

    return results.map((r) => ({
      country: r.country,
      count: Number(r.count),
      lat: r.avg_lat,
      lng: r.avg_lng,
    }));
  }

  /**
   * 도시별 묘비 수 집계 (줌 레벨 5-8)
   * 평균 좌표를 사용하여 도시 중심에 마커 표시
   */
  async countByCity(bounds?: BoundsInput) {
    const conditions: Prisma.Sql[] = [
      Prisma.sql`city IS NOT NULL`,
      Prisma.sql`latitude IS NOT NULL`,
      Prisma.sql`longitude IS NOT NULL`,
    ];

    if (bounds) {
      conditions.push(
        Prisma.sql`latitude >= ${bounds.southWest.lat}`,
        Prisma.sql`latitude <= ${bounds.northEast.lat}`,
        Prisma.sql`longitude >= ${bounds.southWest.lng}`,
        Prisma.sql`longitude <= ${bounds.northEast.lng}`,
      );
    }

    const whereClause = Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`;

    const results = await this.prisma.$queryRaw<
      Array<{
        city: string;
        country: string | null;
        count: bigint;
        avg_lat: number;
        avg_lng: number;
      }>
    >`
      SELECT
        city,
        country,
        COUNT(*) as count,
        AVG(latitude) as avg_lat,
        AVG(longitude) as avg_lng
      FROM "Tombstone"
      ${whereClause}
      GROUP BY city, country
    `;

    return results.map((r) => ({
      city: r.city,
      country: r.country,
      count: Number(r.count),
      lat: r.avg_lat,
      lng: r.avg_lng,
    }));
  }

  /**
   * 구/읍/면/동 별 묘비 수 집계 (줌 레벨 9-12)
   * district가 없으면 city로 fallback
   */
  async countByDistrict(bounds?: BoundsInput) {
    const conditions: Prisma.Sql[] = [
      Prisma.sql`(district IS NOT NULL OR city IS NOT NULL)`,
      Prisma.sql`latitude IS NOT NULL`,
      Prisma.sql`longitude IS NOT NULL`,
    ];

    if (bounds) {
      conditions.push(
        Prisma.sql`latitude >= ${bounds.southWest.lat}`,
        Prisma.sql`latitude <= ${bounds.northEast.lat}`,
        Prisma.sql`longitude >= ${bounds.southWest.lng}`,
        Prisma.sql`longitude <= ${bounds.northEast.lng}`,
      );
    }

    const whereClause = Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`;

    const results = await this.prisma.$queryRaw<
      Array<{
        district: string;
        city: string | null;
        country: string | null;
        count: bigint;
        avg_lat: number;
        avg_lng: number;
      }>
    >`
      SELECT
        COALESCE(district, city) as district,
        city,
        country,
        COUNT(*) as count,
        AVG(latitude) as avg_lat,
        AVG(longitude) as avg_lng
      FROM "Tombstone"
      ${whereClause}
      GROUP BY COALESCE(district, city), city, country
    `;

    return results.map((r) => ({
      district: r.district,
      city: r.city,
      country: r.country,
      count: Number(r.count),
      lat: r.avg_lat,
      lng: r.avg_lng,
    }));
  }

  // =============================
  // Hot Right Now (전역 인기)
  // =============================

  /**
   * 최근 1시간 내 가장 많은 Respect를 받은 묘비
   * 필터 무관, 전역 인기 (사이드바용)
   */
  async getHotTombstones(limit = 5) {
    const cacheKey = `hot:right-now:${limit}`;

    const cached = await this.redis.get<string[]>(cacheKey);
    if (cached) {
      this.logger.debug('Hot Right Now cache hit');
      const tombstones = await this.prisma.tombstone.findMany({
        where: { id: { in: cached } },
      });
      // 캐시 순서 유지
      const tombstoneMap = new Map(tombstones.map((t) => [t.id, t]));
      return cached.map((id) => tombstoneMap.get(id)).filter(Boolean);
    }

    this.logger.debug('Hot Right Now cache miss');

    const oneHourAgo = getHoursAgo(1);

    // 최근 1시간 Respect 많은 순
    const results = await this.prisma.$queryRaw<Array<{ tombstoneId: string }>>`
      SELECT "tombstoneId"
      FROM "Respect"
      WHERE "createdAt" >= ${oneHourAgo}
      GROUP BY "tombstoneId"
      ORDER BY COUNT(*) DESC
      LIMIT ${limit}
    `;

    const tombstoneIds = results.map((r) => r.tombstoneId);

    if (tombstoneIds.length === 0) {
      // 최근 1시간 데이터 없으면 전체 인기순
      const fallback = await this.prisma.tombstone.findMany({
        orderBy: { respectCount: 'desc' },
        take: limit,
      });
      return fallback;
    }

    // 캐시 저장 (5분)
    await this.redis.set(cacheKey, tombstoneIds, 5 * 60);

    const tombstones = await this.prisma.tombstone.findMany({
      where: { id: { in: tombstoneIds } },
    });

    // 순서 유지
    const tombstoneMap = new Map(tombstones.map((t) => [t.id, t]));
    return tombstoneIds.map((id) => tombstoneMap.get(id)).filter(Boolean);
  }

  /**
   * 뷰포트 내 인기 묘비 (Hot in View 용)
   */
  async getHotTombstonesByBounds(bounds: BoundsInput, limit = 10) {
    const { northEast, southWest } = bounds;

    const oneHourAgo = getHoursAgo(1);

    // 뷰포트 내 + 최근 1시간 Respect 많은 순
    const results = await this.prisma.$queryRaw<
      Array<{ tombstoneId: string; count: bigint }>
    >`
      SELECT r."tombstoneId", COUNT(*) as count
      FROM "Respect" r
      JOIN "Tombstone" t ON t.id = r."tombstoneId"
      WHERE r."createdAt" >= ${oneHourAgo}
        AND t.latitude IS NOT NULL
        AND t.longitude IS NOT NULL
        AND t.latitude >= ${southWest.lat}
        AND t.latitude <= ${northEast.lat}
        AND t.longitude >= ${southWest.lng}
        AND t.longitude <= ${northEast.lng}
      GROUP BY r."tombstoneId"
      ORDER BY COUNT(*) DESC
      LIMIT ${limit}
    `;

    const tombstoneIds = results.map((r) => r.tombstoneId);

    if (tombstoneIds.length === 0) {
      // 최근 1시간 데이터 없으면 뷰포트 내 전체 인기순
      const fallback = await this.prisma.tombstone.findMany({
        where: {
          latitude: { gte: southWest.lat, lte: northEast.lat },
          longitude: { gte: southWest.lng, lte: northEast.lng },
        },
        orderBy: { respectCount: 'desc' },
        take: limit,
      });
      return fallback;
    }

    const tombstones = await this.prisma.tombstone.findMany({
      where: { id: { in: tombstoneIds } },
    });

    // 순서 유지
    const tombstoneMap = new Map(tombstones.map((t) => [t.id, t]));
    return tombstoneIds.map((id) => tombstoneMap.get(id)).filter(Boolean);
  }

  /**
   * 오늘 통계 (사이드바용)
   */
  async getTodayStats() {
    const cacheKey = 'stats:today';

    const cached = await this.redis.get<{
      burialCount: number;
      respectCount: number;
    }>(cacheKey);
    if (cached) {
      return cached;
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [burialCount, respectCount] = await Promise.all([
      this.prisma.tombstone.count({
        where: { createdAt: { gte: todayStart } },
      }),
      this.prisma.respect.count({
        where: { createdAt: { gte: todayStart } },
      }),
    ]);

    const stats = { burialCount, respectCount };

    // 5분 캐싱
    await this.redis.set(cacheKey, stats, 5 * 60);

    return stats;
  }

  // =============================
  // 관련 게시물 추천
  // =============================

  /**
   * 하이브리드 추천 알고리즘 (단일 쿼리 최적화)
   * - 로그인 유저: Respect 기록 기반 선호 태그 + 현재 묘비 태그
   * - 비로그인: 현재 묘비의 해시태그/스타일 기반
   *
   * 우선순위 (점수 기반):
   * 1. 같은 해시태그 (선호 태그 우선) - 10점
   * 2. 같은 burialStyle - 5점
   * 3. 인기 게시물 (fallback) - 0점
   */
  async getRelatedTombstones(
    tombstoneId: string,
    userId?: string,
    limit = 5,
    offset = 0,
  ) {
    const current = await this.findOne(tombstoneId);
    let preferredTags = [...current.hashtags];

    // 로그인 유저면 Respect 기록 분석하여 선호 태그 추가
    if (userId) {
      const userPreferredTags = await this.getUserPreferredTags(userId);
      preferredTags = [...new Set([...userPreferredTags, ...current.hashtags])];
    }

    // 단일 쿼리로 우선순위 점수 계산하여 조회
    const results = await this.prisma.$queryRaw<
      Array<{ id: string; priority_score: number }>
    >`
      SELECT
        id,
        (
          CASE WHEN hashtags && ${preferredTags}::text[] THEN 10 ELSE 0 END +
          CASE WHEN "burialStyle" = ${current.burialStyle}::"BurialStyle" THEN 5 ELSE 0 END
        ) as priority_score
      FROM "Tombstone"
      WHERE id != ${tombstoneId}
      ORDER BY priority_score DESC, "respectCount" DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    if (results.length === 0) {
      return [];
    }

    // ID 순서 유지하며 전체 데이터 조회
    const tombstoneIds = results.map((r) => r.id);
    const tombstones = await this.prisma.tombstone.findMany({
      where: { id: { in: tombstoneIds } },
    });

    // 원래 순서대로 정렬
    const tombstoneMap = new Map(tombstones.map((t) => [t.id, t]));
    return tombstoneIds.map((id) => tombstoneMap.get(id)).filter(Boolean);
  }

  /**
   * 유저가 Respect한 묘비들의 해시태그 빈도 분석
   * 가장 많이 Respect한 해시태그 상위 5개 반환
   *
   * Redis 캐싱: userId 기준 10분 TTL.
   * Respect 데이터는 자주 바뀌지 않아 10분 stale 허용.
   */
  private async getUserPreferredTags(userId: string): Promise<string[]> {
    const cacheKey = `user:${userId}:preferredTags`;
    const cacheEnabled = process.env.PREFERRED_TAGS_CACHE !== 'false';

    if (cacheEnabled) {
      const cached = await this.redis.get<string[]>(cacheKey);
      if (cached !== null) {
        return cached;
      }
    }

    const respects = await this.prisma.respect.findMany({
      where: { userId },
      include: {
        tombstone: {
          select: { hashtags: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50, // 최근 50개 Respect 분석
    });

    const tagCounts: Record<string, number> = {};
    respects.forEach((r) => {
      r.tombstone.hashtags.forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    const top = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([tag]) => tag);

    if (cacheEnabled) {
      await this.redis.set(cacheKey, top, 600); // 10분
    }

    return top;
  }

  // =============================
  // Hot Spots (지도용)
  // =============================

  /**
   * Period를 시간(밀리초)으로 변환
   */
  private getPeriodMs(period: HotPeriod): number {
    switch (period) {
      case HotPeriod.DAY:
        return 24 * 60 * 60 * 1000; // 24시간
      case HotPeriod.THREE_DAYS:
        return 3 * 24 * 60 * 60 * 1000; // 3일
      case HotPeriod.WEEK:
        return 7 * 24 * 60 * 60 * 1000; // 7일
      default:
        return 3 * 24 * 60 * 60 * 1000; // 기본 3일
    }
  }

  /**
   * 국가별 Hot Spots (줌 레벨 1-5)
   * 최근 N일 내 헌화 수 기준 정렬
   */
  async getHotCountries(
    limit = 10,
    period: HotPeriod = HotPeriod.THREE_DAYS,
  ): Promise<HotCountry[]> {
    const cacheKey = `hot:countries:${period}:${limit}`;

    const cached = await this.redis.get<HotCountry[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Hot Countries cache hit (${period})`);
      return cached;
    }

    const periodMs = this.getPeriodMs(period);
    const since = new Date(Date.now() - periodMs);

    // 최근 N일 내 헌화 수 기준 국가별 집계 (없으면 tombstone 수 기준)
    const results = await this.prisma.$queryRaw<
      Array<{
        country: string;
        recent_respects: bigint;
        tombstone_count: bigint;
        avg_lat: number;
        avg_lng: number;
      }>
    >`
      SELECT
        t.country,
        COUNT(DISTINCT r.id) as recent_respects,
        COUNT(DISTINCT t.id) as tombstone_count,
        AVG(t.latitude) as avg_lat,
        AVG(t.longitude) as avg_lng
      FROM "Tombstone" t
      LEFT JOIN "Respect" r ON r."tombstoneId" = t.id AND r."createdAt" >= ${since}
      WHERE t.country IS NOT NULL
        AND t.latitude IS NOT NULL
        AND t.longitude IS NOT NULL
      GROUP BY t.country
      ORDER BY recent_respects DESC, tombstone_count DESC
      LIMIT ${limit}
    `;

    const hotCountries: HotCountry[] = results.map((r) => ({
      country: r.country,
      countryCode: r.country,
      recentRespects: Number(r.recent_respects),
      tombstoneCount: Number(r.tombstone_count),
      lat: r.avg_lat,
      lng: r.avg_lng,
    }));

    // 캐싱 (5분)
    await this.redis.set(cacheKey, hotCountries, 5 * 60);

    return hotCountries;
  }

  /**
   * 도시별 Hot Spots (줌 레벨 6-9)
   * 최근 N일 내 헌화 수 기준 정렬
   */
  async getHotCities(
    limit = 10,
    period: HotPeriod = HotPeriod.THREE_DAYS,
  ): Promise<HotCity[]> {
    const cacheKey = `hot:cities:${period}:${limit}`;

    const cached = await this.redis.get<HotCity[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Hot Cities cache hit (${period})`);
      return cached;
    }

    const periodMs = this.getPeriodMs(period);
    const since = new Date(Date.now() - periodMs);

    // 최근 N일 내 헌화 수 기준 도시별 집계 (없으면 tombstone 수 기준)
    const results = await this.prisma.$queryRaw<
      Array<{
        city: string;
        country: string | null;
        recent_respects: bigint;
        tombstone_count: bigint;
        avg_lat: number;
        avg_lng: number;
      }>
    >`
      SELECT
        t.city,
        t.country,
        COUNT(DISTINCT r.id) as recent_respects,
        COUNT(DISTINCT t.id) as tombstone_count,
        AVG(t.latitude) as avg_lat,
        AVG(t.longitude) as avg_lng
      FROM "Tombstone" t
      LEFT JOIN "Respect" r ON r."tombstoneId" = t.id AND r."createdAt" >= ${since}
      WHERE t.city IS NOT NULL
        AND t.latitude IS NOT NULL
        AND t.longitude IS NOT NULL
      GROUP BY t.city, t.country
      ORDER BY recent_respects DESC, tombstone_count DESC
      LIMIT ${limit}
    `;

    const hotCities: HotCity[] = results.map((r) => ({
      city: r.city,
      country: r.country ?? undefined,
      recentRespects: Number(r.recent_respects),
      tombstoneCount: Number(r.tombstone_count),
      lat: r.avg_lat,
      lng: r.avg_lng,
    }));

    // 캐싱 (5분)
    await this.redis.set(cacheKey, hotCities, 5 * 60);

    return hotCities;
  }

  /**
   * 장소별 Hot Spots (줌 레벨 10+)
   * 최근 N일 내 헌화 수 기준 정렬
   */
  async getHotPlaces(
    limit = 10,
    period: HotPeriod = HotPeriod.THREE_DAYS,
  ): Promise<HotPlace[]> {
    const cacheKey = `hot:places:period:${period}:${limit}`;

    const cached = await this.redis.get<HotPlace[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Hot Places cache hit (${period})`);
      return cached;
    }

    const periodMs = this.getPeriodMs(period);
    const since = new Date(Date.now() - periodMs);

    // 최근 N일 내 헌화 수 기준 장소별 집계
    const results = await this.prisma.$queryRaw<
      Array<{
        id: string;
        name: string;
        city: string | null;
        country: string | null;
        recent_respects: bigint;
        tombstone_count: number;
        latitude: number;
        longitude: number;
      }>
    >`
      SELECT
        p.id,
        p.name,
        p.city,
        p.country,
        COUNT(DISTINCT r.id) as recent_respects,
        p."tombstoneCount" as tombstone_count,
        p.latitude,
        p.longitude
      FROM "Place" p
      JOIN "Tombstone" t ON t."placeId" = p.id
      LEFT JOIN "Respect" r ON r."tombstoneId" = t.id AND r."createdAt" >= ${since}
      WHERE p.latitude IS NOT NULL
        AND p.longitude IS NOT NULL
        AND p."tombstoneCount" > 0
      GROUP BY p.id, p.name, p.city, p.country, p."tombstoneCount", p.latitude, p.longitude
      HAVING COUNT(DISTINCT r.id) > 0
      ORDER BY recent_respects DESC
      LIMIT ${limit}
    `;

    const hotPlaces: HotPlace[] = results.map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city ?? undefined,
      country: r.country ?? undefined,
      recentRespects: Number(r.recent_respects),
      tombstoneCount: r.tombstone_count,
      lat: r.latitude,
      lng: r.longitude,
    }));

    // 캐싱 (5분)
    await this.redis.set(cacheKey, hotPlaces, 5 * 60);

    return hotPlaces;
  }
}
