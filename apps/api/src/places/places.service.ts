import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma, Tombstone } from '@prisma/client';
import { PrismaService } from 'nestjs-prisma';

import { getHoursAgo } from '../common/utils/hot-score.util';
import { PaginatedResponse } from '../common/utils/pagination.util';
import { RedisService } from '../redis';
import {
  BoundsInput,
  SortDirection,
  TombstoneSortField,
  TombstoneSortInput,
} from '../tombstones/dto/tombstone-filter.input';
import {
  PlaceFilterInput,
  PlaceSortField,
  PlaceSortInput,
} from './dto/place-filter.input';
import { PlaceConnection, PlaceEdge } from './models/place-connection.model';
import { Place } from './models/place.model';

interface LinkPlaceInput {
  googlePlaceId: string;
  name: string;
  nameEn?: string; // 영어 이름 (slug 생성용)
  types?: string[]; // 장소 유형
  primaryType?: string; // 대표 유형
  latitude: number;
  longitude: number;
  address?: string;
  country?: string;
  state?: string;
  city?: string;
  district?: string;
  postcode?: string;
}

/**
 * Region 타입 목록 (Hot in View에서 제외)
 * Google Places API administrative types
 */
const REGION_TYPES = [
  'locality', // 시/도시
  'sublocality', // 구/동
  'sublocality_level_1',
  'sublocality_level_2',
  'sublocality_level_3',
  'sublocality_level_4',
  'sublocality_level_5',
  'administrative_area_level_1', // 도/주
  'administrative_area_level_2', // 군/카운티
  'administrative_area_level_3',
  'administrative_area_level_4',
  'administrative_area_level_5',
  'country', // 국가
  'postal_code',
  'postal_town',
  'neighborhood', // 동네
  'political', // 정치 구역
  'colloquial_area', // 비공식 지역명
];

/**
 * URL-friendly slug 생성 (영어만)
 * "N Seoul Tower" → "n-seoul-tower"
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // 영문, 숫자, 공백, 하이픈만 유지 (한글 제거)
    .replace(/\s+/g, '-') // 공백 → 하이픈
    .replace(/-+/g, '-') // 중복 하이픈 제거
    .replace(/^-|-$/g, ''); // 앞뒤 하이픈 제거
}

/**
 * Hot Score v2 알고리즘 설정
 * hotScore = (volumeScore × VOLUME_WEIGHT) + (velocityScore × VELOCITY_WEIGHT)
 */
interface HotScoreConfig {
  volumeWeight: number; // Volume 가중치 (누적 인기도)
  velocityWeight: number; // Velocity 가중치 (최근 활동)
  burialMultiplier: number; // Burial 가중치 (콘텐츠 생성)
  respectMultiplier: number; // Respect 가중치 (참여도)
  decayHours: number; // Time decay 기간 (시간)
  minFreshness: number; // 최소 freshness (완전 소멸 방지)
  velocityHours: number; // Velocity 계산 시간 범위
}

const HOT_SCORE_CONFIG: HotScoreConfig = {
  volumeWeight: 0.4, // 40% - 누적 인기도
  velocityWeight: 0.6, // 60% - 최근 활동 트렌드
  burialMultiplier: 3.0, // Burial은 3배 가중치 (희귀하고 가치있음)
  respectMultiplier: 1.0, // Respect는 1배 (기본 참여도)
  decayHours: 168, // 7일 decay
  minFreshness: 0.1, // 최소 10% (역사적 장소 보존)
  velocityHours: 24, // 최근 24시간
};

/**
 * Hot Score 계산에 필요한 Place 메트릭스
 */
interface PlaceMetrics {
  tombstoneCount: number;
  totalRespects: number;
  recentBurials: number;
  recentRespects: number;
  lastBurialAt: Date | null;
  lastRespectAt: Date | null;
}

@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);
  private readonly CACHE_TTL = 5 * 60; // 5분
  private readonly config = HOT_SCORE_CONFIG;

  constructor(private prisma: PrismaService, private redis: RedisService) {}

  /**
   * Place upsert (Hashtag 패턴)
   * googlePlaceId로 기존 Place 찾거나 새로 생성
   */
  async upsertPlace(input: LinkPlaceInput): Promise<Place> {
    // 기존 Place 확인
    const existing = await this.prisma.place.findUnique({
      where: { googlePlaceId: input.googlePlaceId },
    });

    if (existing) {
      // 기존 Place 업데이트
      return this.prisma.place.update({
        where: { id: existing.id },
        data: {
          name: input.name,
          tombstoneCount: { increment: 1 },
          lastBurialAt: new Date(), // 마지막 burial 시간 갱신
        },
      });
    }

    // 새 Place 생성 - 영어 이름으로 slug 생성
    let slug = generateSlug(input.nameEn || input.name);

    // slug가 빈 문자열이면 fallback
    if (!slug) {
      slug = `place-${Date.now()}`;
    }

    // slug 중복 확인 및 처리
    const existingSlug = await this.prisma.place.findUnique({
      where: { slug },
    });

    if (existingSlug) {
      // 중복 시 suffix 추가 (예: n-seoul-tower-2)
      const count = await this.prisma.place.count({
        where: { slug: { startsWith: slug } },
      });
      slug = `${slug}-${count + 1}`;
    }

    return this.prisma.place.create({
      data: {
        googlePlaceId: input.googlePlaceId,
        name: input.name,
        nameEn: input.nameEn,
        slug,
        types: input.types || [],
        primaryType: input.primaryType,
        latitude: input.latitude,
        longitude: input.longitude,
        address: input.address,
        country: input.country,
        state: input.state,
        city: input.city,
        district: input.district,
        postcode: input.postcode,
        tombstoneCount: 1,
        lastBurialAt: new Date(), // 첫 burial 시간
      },
    });
  }

  /**
   * Tombstone에 Place 연결
   * TombstonesService.create()에서 호출
   */
  async linkPlaceToTombstone(
    tombstoneId: string,
    input: LinkPlaceInput,
  ): Promise<void> {
    const place = await this.upsertPlace(input);

    await this.prisma.tombstone.update({
      where: { id: tombstoneId },
      data: {
        placeId: place.id,
        googlePlaceId: input.googlePlaceId,
        placeName: input.name,
      },
    });

    // Hot Score 업데이트 (비동기로 처리)
    this.updatePlaceHotScore(place.id).catch((err) =>
      this.logger.warn(`Failed to update hot score: ${err.message}`),
    );

    // 캐시 무효화
    await this.invalidatePopularPlacesCache();
  }

  /**
   * Tombstone 삭제 시 Place 통계 업데이트
   */
  async decrementTombstoneCount(placeId: string): Promise<void> {
    await this.prisma.place.update({
      where: { id: placeId },
      data: { tombstoneCount: { decrement: 1 } },
    });
    await this.invalidatePopularPlacesCache();
  }

  /**
   * Respect 토글 시 Place totalRespects 업데이트
   * delta > 0: 헌화 추가 (lastRespectAt 갱신)
   * delta < 0: 헌화 취소
   */
  async updateTotalRespects(placeId: string, delta: number): Promise<void> {
    const updateData: {
      totalRespects: { increment: number };
      lastRespectAt?: Date;
    } = {
      totalRespects: { increment: delta },
    };

    // 헌화 추가 시 lastRespectAt 갱신
    if (delta > 0) {
      updateData.lastRespectAt = new Date();
    }

    await this.prisma.place.update({
      where: { id: placeId },
      data: updateData,
    });

    // Hot Score 업데이트 (비동기로 처리)
    this.updatePlaceHotScore(placeId).catch((err) =>
      this.logger.warn(`Failed to update hot score on respect: ${err.message}`),
    );
  }

  // === Query Methods ===

  async findOne(id: string): Promise<Place> {
    const place = await this.prisma.place.findUnique({
      where: { id },
    });

    if (!place) {
      throw new NotFoundException(`Place with ID ${id} not found`);
    }

    return place;
  }

  async findByGooglePlaceId(googlePlaceId: string): Promise<Place | null> {
    return this.prisma.place.findUnique({
      where: { googlePlaceId },
    });
  }

  async findBySlug(slug: string): Promise<Place | null> {
    return this.prisma.place.findUnique({
      where: { slug },
    });
  }

  async findMany(
    first: number,
    after?: string,
    filter?: PlaceFilterInput,
    sort?: PlaceSortInput,
  ): Promise<PlaceConnection> {
    const where: Prisma.PlaceWhereInput = {};

    // 필터 적용
    if (filter?.country) {
      where.country = filter.country;
    }
    if (filter?.city) {
      where.city = filter.city;
    }
    if (filter?.search) {
      where.name = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter?.types && filter.types.length > 0) {
      // types 배열에 하나라도 포함되면 매칭 (hasSome)
      where.types = { hasSome: filter.types };
    }
    if (filter?.primaryType) {
      where.primaryType = filter.primaryType;
    }

    // 정렬 설정
    const sortField = sort?.field || PlaceSortField.TOMBSTONE_COUNT;
    const sortDirection = sort?.direction || 'DESC';

    let orderBy: Prisma.PlaceOrderByWithRelationInput;
    switch (sortField) {
      case PlaceSortField.TOTAL_RESPECTS:
        orderBy = {
          totalRespects: sortDirection.toLowerCase() as 'asc' | 'desc',
        };
        break;
      case PlaceSortField.CREATED_AT:
        orderBy = { createdAt: sortDirection.toLowerCase() as 'asc' | 'desc' };
        break;
      default:
        orderBy = {
          tombstoneCount: sortDirection.toLowerCase() as 'asc' | 'desc',
        };
    }

    // 커서 기반 페이지네이션
    const cursorObj = after ? { id: after } : undefined;

    const [places, totalCount] = await Promise.all([
      this.prisma.place.findMany({
        where,
        orderBy,
        take: first + 1, // 다음 페이지 확인용
        skip: after ? 1 : 0,
        cursor: cursorObj,
      }),
      this.prisma.place.count({ where }),
    ]);

    const hasNextPage = places.length > first;
    const nodes = hasNextPage ? places.slice(0, -1) : places;

    const edges: PlaceEdge[] = nodes.map((place) => ({
      node: place,
      cursor: place.id,
    }));

    return {
      edges,
      pageInfo: {
        hasNextPage,
        hasPreviousPage: !!after,
        startCursor: edges[0]?.cursor,
        endCursor: edges[edges.length - 1]?.cursor,
      },
      totalCount,
    };
  }

  /**
   * 인기 장소 TOP N
   */
  async getPopular(limit: number, filter?: PlaceFilterInput): Promise<Place[]> {
    // 캐시 키 생성 (필터 포함)
    const filterKey = filter
      ? `:${filter.types?.join(',') || ''}:${filter.primaryType || ''}`
      : '';
    const cacheKey = `popular:places:${limit}${filterKey}`;

    // 캐시 확인
    const cached = await this.redis.get<Place[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Redis cache hit (key: ${cacheKey})`);
      return cached;
    }

    const where: Prisma.PlaceWhereInput = {};

    // 필터 적용
    if (filter?.types && filter.types.length > 0) {
      where.types = { hasSome: filter.types };
    }
    if (filter?.primaryType) {
      where.primaryType = filter.primaryType;
    }
    if (filter?.country) {
      where.country = filter.country;
    }
    if (filter?.city) {
      where.city = filter.city;
    }

    const places = await this.prisma.place.findMany({
      where,
      orderBy: { hotScore: 'desc' },
      take: limit,
    });

    // 캐싱
    await this.redis.set(cacheKey, places, this.CACHE_TTL);

    return places;
  }

  /**
   * 인기 POI TOP N (지역/행정구역 제외)
   * Place 페이지의 Hot Places 섹션용
   */
  async getPopularPOIs(
    limit: number,
    filter?: PlaceFilterInput,
  ): Promise<Place[]> {
    // 캐시 키 생성
    const filterKey = filter
      ? `:${filter.types?.join(',') || ''}:${filter.primaryType || ''}:${
          filter.country || ''
        }:${filter.city || ''}`
      : '';
    const cacheKey = `popular:pois:${limit}${filterKey}`;

    // 캐시 확인
    const cached = await this.redis.get<Place[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Redis cache hit (key: ${cacheKey})`);
      return cached;
    }

    // POI 필터 조건 (region 타입 제외)
    const poiFilter = {
      OR: [
        { primaryType: { notIn: REGION_TYPES } },
        { primaryType: null }, // 레거시 데이터 포함
      ],
    };

    const where: Prisma.PlaceWhereInput = {
      tombstoneCount: { gt: 0 },
      ...poiFilter,
    };

    // 추가 필터 적용
    if (filter?.types && filter.types.length > 0) {
      where.types = { hasSome: filter.types };
    }
    if (filter?.primaryType) {
      where.primaryType = filter.primaryType;
    }
    if (filter?.country) {
      where.country = filter.country;
    }
    if (filter?.city) {
      where.city = filter.city;
    }

    const places = await this.prisma.place.findMany({
      where,
      orderBy: { hotScore: 'desc' },
      take: limit,
    });

    // 캐싱 (5분)
    await this.redis.set(cacheKey, places, this.CACHE_TTL);

    return places;
  }

  /**
   * 뷰포트 내 인기 장소 (Hot in View)
   * bounds 영역 내에서 hotScore 기준 상위 N개
   * 부족하면 글로벌 인기 장소로 채움
   */
  async getHotPlacesByBounds(
    bounds: BoundsInput,
    limit: number,
  ): Promise<Place[]> {
    const { northEast, southWest } = bounds;

    // 캐시 키 생성 (bounds를 반올림해서 캐시 히트율 높임)
    const roundedBounds = {
      ne: {
        lat: Math.round(northEast.lat * 10) / 10,
        lng: Math.round(northEast.lng * 10) / 10,
      },
      sw: {
        lat: Math.round(southWest.lat * 10) / 10,
        lng: Math.round(southWest.lng * 10) / 10,
      },
    };
    const cacheKey = `hot:places:bounds:${roundedBounds.ne.lat}:${roundedBounds.ne.lng}:${roundedBounds.sw.lat}:${roundedBounds.sw.lng}:${limit}`;

    // 캐시 확인 (짧은 TTL - 1분)
    const cached = await this.redis.get<Place[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Redis cache hit (key: ${cacheKey})`);
      return cached;
    }

    // POI 필터 조건 (region 타입 제외)
    const poiFilter = {
      OR: [
        { primaryType: { notIn: REGION_TYPES } }, // POI 타입만
        { primaryType: null }, // null이면 일단 포함 (레거시 데이터)
      ],
    };

    // 1. 뷰포트 내 Hot POI 조회 (hotScore 기준 정렬)
    const placesInBounds = await this.prisma.place.findMany({
      where: {
        latitude: {
          gte: southWest.lat,
          lte: northEast.lat,
        },
        longitude: {
          gte: southWest.lng,
          lte: northEast.lng,
        },
        tombstoneCount: {
          gt: 0,
        },
        ...poiFilter,
      },
      orderBy: { hotScore: 'desc' },
      take: limit,
    });

    let result = placesInBounds;

    // 2. 부족하면 글로벌 Hot POI로 채움
    if (placesInBounds.length < limit) {
      const existingIds = placesInBounds.map((p) => p.id);
      const remaining = limit - placesInBounds.length;

      const globalPlaces = await this.prisma.place.findMany({
        where: {
          id: { notIn: existingIds },
          tombstoneCount: { gt: 0 },
          ...poiFilter,
        },
        orderBy: { hotScore: 'desc' },
        take: remaining,
      });

      result = [...placesInBounds, ...globalPlaces];
    }

    // 캐싱 (1분)
    await this.redis.set(cacheKey, result, 60);

    return result;
  }

  /**
   * Place의 트렌딩 해시태그
   */
  async getTrendingHashtags(
    placeId: string,
    limit: number,
  ): Promise<{ tag: string; count: number }[]> {
    // 해당 Place의 Tombstone들에서 해시태그 빈도 분석
    const results = await this.prisma.tombstoneHashtag.groupBy({
      by: ['hashtagId'],
      where: {
        tombstone: {
          placeId: placeId,
        },
      },
      _count: { hashtagId: true },
      orderBy: { _count: { hashtagId: 'desc' } },
      take: limit,
    });

    if (results.length === 0) {
      return [];
    }

    // 해시태그 이름 조회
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
   * Place의 Tombstone 목록 (정렬 지원)
   */
  async getTombstones(
    placeId: string,
    first: number,
    after?: string,
    sort?: TombstoneSortInput,
  ): Promise<PaginatedResponse<Tombstone>> {
    const cursorObj = after ? { id: after } : undefined;

    // 정렬 설정
    const sortField = sort?.field || TombstoneSortField.CREATED_AT;
    const sortDirection = sort?.direction || SortDirection.DESC;
    const direction = sortDirection.toLowerCase() as 'asc' | 'desc';

    let orderBy: Prisma.TombstoneOrderByWithRelationInput[];
    switch (sortField) {
      case TombstoneSortField.RESPECT_COUNT:
        // MOURNED: Respect 많은 순
        orderBy = [{ respectCount: direction }, { createdAt: 'desc' }];
        break;
      case TombstoneSortField.HOT:
        // HOT: Respect 많은 순 + 최신순 (Tombstone에 hotScore 없음)
        orderBy = [{ respectCount: direction }, { createdAt: 'desc' }];
        break;
      case TombstoneSortField.RISING:
        // RISING: 최신순 (Tombstone에 recentRespects 없음)
        orderBy = [{ createdAt: direction }];
        break;
      case TombstoneSortField.RANDOM:
        // RANDOM은 특별 처리 필요 (일단 createdAt)
        orderBy = [{ createdAt: direction }];
        break;
      default:
        // NEW: 최신순
        orderBy = [{ createdAt: direction }];
    }

    const [tombstones, totalCount] = await Promise.all([
      this.prisma.tombstone.findMany({
        where: { placeId },
        orderBy,
        take: first + 1,
        skip: after ? 1 : 0,
        cursor: cursorObj,
      }),
      this.prisma.tombstone.count({ where: { placeId } }),
    ]);

    const hasNextPage = tombstones.length > first;
    const nodes = hasNextPage ? tombstones.slice(0, -1) : tombstones;

    const edges = nodes.map((t) => ({
      node: t,
      cursor: t.id,
    }));

    return {
      edges,
      pageInfo: {
        hasNextPage,
        hasPreviousPage: !!after,
        startCursor: edges[0]?.cursor,
        endCursor: edges[edges.length - 1]?.cursor,
      },
      totalCount,
    };
  }

  /**
   * 오늘 추가된 묘비 수
   */
  async getTodayBuriedCount(placeId: string): Promise<number> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return this.prisma.tombstone.count({
      where: {
        placeId,
        createdAt: { gte: todayStart },
      },
    });
  }

  /**
   * 별로 승천한 묘비 수
   */
  async getAscendedCount(placeId: string): Promise<number> {
    return this.prisma.tombstone.count({
      where: {
        placeId,
        isAscended: true,
      },
    });
  }

  /**
   * 묻혀있는 묘비 수 (isAscended: false)
   */
  async getBuriedCount(placeId: string): Promise<number> {
    return this.prisma.tombstone.count({
      where: {
        placeId,
        isAscended: false,
      },
    });
  }

  /**
   * 캐시 무효화
   */
  private async invalidatePopularPlacesCache(): Promise<void> {
    await this.redis.delByPattern('popular:places:*');
    await this.redis.delByPattern('hot:places:*');
    this.logger.debug('Popular places cache invalidated');
  }

  // ============================================
  // Hot Score v2 (개선된 트렌딩 알고리즘)
  // ============================================

  private readonly HOT_PLACES_KEY = 'hot:places:global'; // Redis Sorted Set key

  /**
   * Hot Score v2 계산
   * hotScore = (volumeScore × 0.4) + (velocityScore × 0.6)
   *
   * Volume (40%): 누적 인기도
   *   - log₁₀(tombstoneCount + 1) × 0.3 + log₁₀(totalRespects + 1) × 0.7
   *   - Respects가 더 중요 (품질 지표)
   *
   * Velocity (60%): 최근 활동 트렌드
   *   - (recentBurials × 3 + recentRespects × 1) × freshness
   *   - Burial이 더 가중치 (희귀하고 가치있는 활동)
   *
   * Freshness: 최근 활동 기준 decay
   *   - max(0.1, 1 - hoursSinceLastActivity / 168)
   *   - 최소 10% 유지 (역사적 장소 보존)
   */
  private calculateHotScore(metrics: PlaceMetrics): number {
    const volumeScore = this.calculateVolumeScore(metrics);
    const velocityScore = this.calculateVelocityScore(metrics);

    const hotScore =
      volumeScore * this.config.volumeWeight +
      velocityScore * this.config.velocityWeight;

    return hotScore;
  }

  /**
   * Volume Score 계산 (누적 인기도)
   * log₁₀(tombstones + 1) × 0.3 + log₁₀(respects + 1) × 0.7
   * 정규화: 0-100 범위로 조정
   */
  private calculateVolumeScore(metrics: PlaceMetrics): number {
    const tombstoneScore = Math.log10(metrics.tombstoneCount + 1);
    const respectScore = Math.log10(metrics.totalRespects + 1);

    // 가중 조합 (Respects가 더 중요)
    const rawScore = tombstoneScore * 0.3 + respectScore * 0.7;

    // 정규화 (max ~100K respects, ~10K tombstones 가정)
    // log₁₀(100000) ≈ 5, log₁₀(10000) ≈ 4
    // rawScore 최대 ≈ 4 × 0.3 + 5 × 0.7 = 1.2 + 3.5 = 4.7
    return Math.min(100, rawScore * 20);
  }

  /**
   * Velocity Score 계산 (최근 활동 트렌드)
   * (recentBurials × 3 + recentRespects × 1) × freshness
   */
  private calculateVelocityScore(metrics: PlaceMetrics): number {
    const recentActivity =
      metrics.recentBurials * this.config.burialMultiplier +
      metrics.recentRespects * this.config.respectMultiplier;

    const freshness = this.calculateFreshness(metrics);

    return recentActivity * freshness;
  }

  /**
   * Freshness 계산 (시간 decay)
   * 가장 최근 활동 (burial 또는 respect) 기준
   * 최소 10% 유지 (역사적 장소 완전 소멸 방지)
   */
  private calculateFreshness(metrics: PlaceMetrics): number {
    const lastBurialTime = metrics.lastBurialAt?.getTime() ?? 0;
    const lastRespectTime = metrics.lastRespectAt?.getTime() ?? 0;
    const lastActivity = Math.max(lastBurialTime, lastRespectTime);

    if (!lastActivity) {
      return this.config.minFreshness;
    }

    const hoursSinceLastActivity =
      (Date.now() - lastActivity) / (1000 * 60 * 60);
    const decay = 1 - hoursSinceLastActivity / this.config.decayHours;

    return Math.max(this.config.minFreshness, decay);
  }

  /**
   * [Legacy] 기존 알고리즘 (v1) - 호환성 유지용
   * @deprecated Use calculateHotScore(metrics) instead
   */
  private calculateHotScoreLegacy(
    tombstoneCount: number,
    recentBurialCount: number,
    lastBurialAt: Date | null,
  ): number {
    const volumeScore = Math.log10(Math.max(tombstoneCount, 1));
    const velocityScore = recentBurialCount * 2;

    let timeDecay = 1;
    if (lastBurialAt) {
      const hoursSinceLastBurial =
        (Date.now() - lastBurialAt.getTime()) / (1000 * 60 * 60);
      timeDecay = Math.max(
        0,
        1 - hoursSinceLastBurial / this.config.decayHours,
      );
    }

    return (volumeScore + velocityScore) * timeDecay;
  }

  /**
   * 특정 Place의 Hot Score 업데이트 (v2)
   * burial 생성/삭제 또는 respect 토글 시 호출
   * (hot-score.util.ts 참고)
   */
  async updatePlaceHotScore(placeId: string): Promise<void> {
    const velocityThreshold = getHoursAgo(this.config.velocityHours);

    // Place 정보 + 최근 활동 수 조회 (병렬)
    const [place, recentBurialsResult, recentRespectsResult] =
      await Promise.all([
        this.prisma.place.findUnique({
          where: { id: placeId },
          select: {
            tombstoneCount: true,
            totalRespects: true,
            lastBurialAt: true,
            lastRespectAt: true,
          },
        }),
        // 최근 24시간 burial 수
        this.prisma.tombstone.count({
          where: {
            placeId,
            createdAt: { gte: velocityThreshold },
          },
        }),
        // 최근 24시간 respect 수 (해당 장소의 묘비들에 대한)
        this.prisma.respect.count({
          where: {
            tombstone: { placeId },
            createdAt: { gte: velocityThreshold },
          },
        }),
      ]);

    if (!place) return;

    const metrics: PlaceMetrics = {
      tombstoneCount: place.tombstoneCount,
      totalRespects: place.totalRespects,
      recentBurials: recentBurialsResult,
      recentRespects: recentRespectsResult,
      lastBurialAt: place.lastBurialAt,
      lastRespectAt: place.lastRespectAt,
    };

    const hotScore = this.calculateHotScore(metrics);

    // DB 업데이트 (캐시 필드 포함)
    await this.prisma.place.update({
      where: { id: placeId },
      data: {
        hotScore,
        recentBurials: recentBurialsResult,
        recentRespects: recentRespectsResult,
        hotScoreUpdatedAt: new Date(),
      },
    });

    // Redis Sorted Set 업데이트
    await this.redis.zadd(this.HOT_PLACES_KEY, hotScore, placeId);

    this.logger.debug(
      `Updated hot score for place ${placeId}: ${hotScore.toFixed(2)} ` +
        `(volume=${this.calculateVolumeScore(metrics).toFixed(2)}, ` +
        `velocity=${this.calculateVelocityScore(metrics).toFixed(2)})`,
    );
  }

  /**
   * 모든 Place의 Hot Score 재계산 (v2)
   * 매 시간 자동 실행 (Cron)
   *
   * 1. 최근 24시간 metrics 업데이트 (recentBurials, recentRespects)
   * 2. Hot Score 재계산
   * 3. Redis 랭킹 갱신
   */
  @Cron(CronExpression.EVERY_HOUR)
  async recalculateAllHotScores(): Promise<void> {
    this.logger.log('Recalculating all hot scores (v2)...');

    const velocityThreshold = getHoursAgo(this.config.velocityHours);

    // 1. 모든 Place 조회 (새 필드 포함)
    const places = await this.prisma.place.findMany({
      where: { tombstoneCount: { gt: 0 } },
      select: {
        id: true,
        tombstoneCount: true,
        totalRespects: true,
        lastBurialAt: true,
        lastRespectAt: true,
      },
    });

    if (places.length === 0) {
      this.logger.log('No places to recalculate');
      return;
    }

    const placeIds = places.map((p) => p.id);

    // 2. 최근 활동 수 배치 조회 (병렬)
    const [recentBurialCounts, recentRespectCounts] = await Promise.all([
      // 최근 24시간 burial 수
      this.prisma.tombstone.groupBy({
        by: ['placeId'],
        where: {
          placeId: { in: placeIds },
          createdAt: { gte: velocityThreshold },
        },
        _count: { id: true },
      }),
      // 최근 24시간 respect 수
      this.prisma.$queryRaw<{ placeId: string; count: bigint }[]>`
        SELECT t."placeId", COUNT(r.id) as count
        FROM "Respect" r
        JOIN "Tombstone" t ON r."tombstoneId" = t.id
        WHERE t."placeId" IN (${Prisma.join(placeIds)})
          AND r."createdAt" >= ${velocityThreshold}
        GROUP BY t."placeId"
      `,
    ]);

    const recentBurialMap = new Map(
      recentBurialCounts.map((r) => [r.placeId, r._count.id]),
    );
    const recentRespectMap = new Map(
      recentRespectCounts.map((r) => [r.placeId, Number(r.count)]),
    );

    // 3. Hot Score 계산 및 업데이트 데이터 준비
    const updates: {
      id: string;
      hotScore: number;
      recentBurials: number;
      recentRespects: number;
    }[] = [];
    const redisUpdates: [number, string][] = [];

    for (const place of places) {
      const recentBurials = recentBurialMap.get(place.id) || 0;
      const recentRespects = recentRespectMap.get(place.id) || 0;

      const metrics: PlaceMetrics = {
        tombstoneCount: place.tombstoneCount,
        totalRespects: place.totalRespects,
        recentBurials,
        recentRespects,
        lastBurialAt: place.lastBurialAt,
        lastRespectAt: place.lastRespectAt,
      };

      const hotScore = this.calculateHotScore(metrics);

      updates.push({ id: place.id, hotScore, recentBurials, recentRespects });
      redisUpdates.push([hotScore, place.id]);
    }

    // 4. 배치 업데이트 (DB) - Raw SQL로 한 번에 처리
    // 기존: N개 쿼리 (Place 100개 → 100회)
    // 개선: 1개 쿼리 (배치)
    if (updates.length > 0) {
      const now = new Date();

      // PostgreSQL UPDATE ... FROM (VALUES ...) 패턴
      // 청크로 나눠서 처리 (한 번에 너무 많으면 쿼리 길이 초과)
      const CHUNK_SIZE = 100;
      for (let i = 0; i < updates.length; i += CHUNK_SIZE) {
        const chunk = updates.slice(i, i + CHUNK_SIZE);

        // VALUES 절 생성
        const valuesClause = chunk
          .map(
            (u) =>
              `('${u.id}', ${u.hotScore}, ${u.recentBurials}, ${u.recentRespects})`,
          )
          .join(', ');

        await this.prisma.$executeRawUnsafe(
          `
          UPDATE "Place"
          SET
            "hotScore" = data.hot_score,
            "recentBurials" = data.recent_burials,
            "recentRespects" = data.recent_respects,
            "hotScoreUpdatedAt" = $1
          FROM (VALUES ${valuesClause})
            AS data(id, hot_score, recent_burials, recent_respects)
          WHERE "Place".id = data.id
        `,
          now,
        );
      }
    }

    // 5. Redis Sorted Set 초기화 후 벌크 추가
    await this.redis.del(this.HOT_PLACES_KEY);
    if (redisUpdates.length > 0) {
      await this.redis.zaddBulk(this.HOT_PLACES_KEY, redisUpdates);
    }

    // 6. 캐시 무효화
    await this.invalidatePopularPlacesCache();

    this.logger.log(`Recalculated hot scores (v2) for ${places.length} places`);
  }

  /**
   * 주변 인기 장소 (Near Me 사이드바용)
   * Fallback 전략:
   * 1. 5km 내 인기 장소
   * 2. 부족하면 같은 나라 인기 장소로 채움
   * 3. 그래도 부족하면 전체 인기 장소로 채움
   *
   * @param lat 사용자 위도
   * @param lng 사용자 경도
   * @param country 사용자 국가 (optional)
   * @param limit 최대 개수 (기본 5)
   */
  async getNearbyPopularPlaces(
    lat: number,
    lng: number,
    country?: string,
    limit = 5,
  ): Promise<{ places: Place[]; source: 'nearby' | 'country' | 'global' }> {
    const RADIUS_KM = 5;

    // 위도/경도 범위 계산 (대략적인 5km 반경)
    // 위도 1도 ≈ 111km, 경도는 위도에 따라 다름
    const latDelta = RADIUS_KM / 111;
    const lngDelta = RADIUS_KM / (111 * Math.cos((lat * Math.PI) / 180));

    // POI 필터 조건 (region 타입 제외)
    const poiFilter = {
      OR: [{ primaryType: { notIn: REGION_TYPES } }, { primaryType: null }],
    };

    // 1. 5km 내 인기 장소
    const nearbyPlaces = await this.prisma.place.findMany({
      where: {
        latitude: { gte: lat - latDelta, lte: lat + latDelta },
        longitude: { gte: lng - lngDelta, lte: lng + lngDelta },
        tombstoneCount: { gt: 0 },
        ...poiFilter,
      },
      orderBy: { hotScore: 'desc' },
      take: limit,
    });

    if (nearbyPlaces.length >= limit) {
      return { places: nearbyPlaces, source: 'nearby' };
    }

    // 2. 부족하면 같은 나라 인기 장소로 채움
    const existingIds = nearbyPlaces.map((p) => p.id);
    let remaining = limit - nearbyPlaces.length;

    if (country && remaining > 0) {
      const countryPlaces = await this.prisma.place.findMany({
        where: {
          id: { notIn: existingIds },
          country: country,
          tombstoneCount: { gt: 0 },
          ...poiFilter,
        },
        orderBy: { hotScore: 'desc' },
        take: remaining,
      });

      nearbyPlaces.push(...countryPlaces);
      existingIds.push(...countryPlaces.map((p) => p.id));
      remaining = limit - nearbyPlaces.length;

      if (remaining <= 0) {
        return { places: nearbyPlaces, source: 'country' };
      }
    }

    // 3. 그래도 부족하면 전체 인기 장소로 채움
    if (remaining > 0) {
      const globalPlaces = await this.prisma.place.findMany({
        where: {
          id: { notIn: existingIds },
          tombstoneCount: { gt: 0 },
          ...poiFilter,
        },
        orderBy: { hotScore: 'desc' },
        take: remaining,
      });

      nearbyPlaces.push(...globalPlaces);
    }

    // source 결정: 가장 마지막에 사용된 소스
    const source =
      nearbyPlaces.length === 0
        ? 'global'
        : existingIds.length >
          nearbyPlaces.filter((p) => {
            const pLat = p.latitude;
            const pLng = p.longitude;
            return (
              pLat >= lat - latDelta &&
              pLat <= lat + latDelta &&
              pLng >= lng - lngDelta &&
              pLng <= lng + lngDelta
            );
          }).length
        ? country
          ? 'country'
          : 'global'
        : 'nearby';

    return {
      places: nearbyPlaces,
      source: source as 'nearby' | 'country' | 'global',
    };
  }

  /**
   * Redis에서 글로벌 Hot Places 조회 (빠른 조회용)
   */
  async getGlobalHotPlaces(limit: number): Promise<Place[]> {
    // Redis에서 상위 N개 place ID 조회
    const placeIds = await this.redis.zrevrange(
      this.HOT_PLACES_KEY,
      0,
      limit - 1,
    );

    if (!placeIds || placeIds.length === 0) {
      // Redis에 데이터 없으면 DB에서 직접 조회
      return this.prisma.place.findMany({
        where: { tombstoneCount: { gt: 0 } },
        orderBy: { hotScore: 'desc' },
        take: limit,
      });
    }

    // Place 상세 조회 (순서 유지)
    const places = await this.prisma.place.findMany({
      where: { id: { in: placeIds } },
    });

    // Redis 순서대로 정렬
    const placeMap = new Map(places.map((p) => [p.id, p]));
    return placeIds.map((id) => placeMap.get(id)).filter(Boolean) as Place[];
  }
}
