import { Inject, UseGuards } from '@nestjs/common';
import {
  Args,
  Int,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Tombstone as PrismaTombstone, User } from '@prisma/client';
import { PubSub } from 'graphql-subscriptions';

import { GqlAuthGuard, GqlOptionalAuthGuard } from '../auth/gql-auth.guard';
import { UserEntity } from '../common/decorators/user.decorator';
import { PUB_SUB } from '../common/pubsub/pubsub.module';
import {
  clampFirst,
  clampLimit,
  clampOffset,
  PAGINATION_LIMITS,
} from '../common/utils/pagination.util';
import { Place } from '../places/models/place.model';
import { PlacesService } from '../places/places.service';
import { AscendTombstoneInput } from './dto/ascend-tombstone.input';
import { CreateTombstoneInput } from './dto/create-tombstone.input';
import {
  AscendedFilterInput,
  AscendedSortInput,
  BoundsInput,
  MyTombstoneFilterInput,
  TombstoneFilterInput,
  TombstoneSortInput,
} from './dto/tombstone-filter.input';
import { UpdateTombstoneInput } from './dto/update-tombstone.input';
import { PlaceLoader } from './loaders/place.loader';
import { RespectLoader } from './loaders/respect.loader';
import {
  CityAggregation,
  CountryAggregation,
  DistrictAggregation,
  HotCity,
  HotCountry,
  HotPeriod,
  HotPlace,
} from './models/map-aggregation.model';
import { RespectResult } from './models/respect-result.model';
import { TodayStats } from './models/today-stats.model';
import { TombstoneConnection } from './models/tombstone-connection.model';
import { TombstoneMarker } from './models/tombstone-marker.model';
import { SimilarTombstonesResult } from './models/similar-tombstone.model';
import { Location, Tombstone } from './models/tombstone.model';
import { TombstonesService } from './tombstones.service';

// Subscription 이벤트 상수
const TOMBSTONE_CREATED = 'tombstoneCreated';
const TOMBSTONE_ASCENDED = 'tombstoneAscended';

@Resolver(() => Tombstone)
export class TombstonesResolver {
  constructor(
    private readonly tombstonesService: TombstonesService,
    private readonly placesService: PlacesService,
    private readonly respectLoader: RespectLoader,
    private readonly placeLoader: PlaceLoader,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Inject(PUB_SUB) private readonly pubSub: PubSub<any>,
  ) {}

  // =============================
  // Queries
  // =============================

  @Query(() => TombstoneConnection)
  @UseGuards(GqlOptionalAuthGuard)
  async tombstones(
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @Args('filter', { nullable: true }) filter?: TombstoneFilterInput,
    @Args('sort', { nullable: true }) sort?: TombstoneSortInput,
  ) {
    return this.tombstonesService.findMany(
      clampFirst(first),
      after,
      filter,
      sort,
    );
  }

  // 단일 조회: tombstone(id: "xxx")
  @Query(() => Tombstone, { nullable: true })
  @UseGuards(GqlOptionalAuthGuard)
  async tombstone(@Args('id') id: string) {
    return this.tombstonesService.findOne(id);
  }

  // 유사한 묘비 조회 (RAG용)
  @Query(() => SimilarTombstonesResult)
  async similarTombstones(
    @Args('tombstoneId') tombstoneId: string,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ): Promise<SimilarTombstonesResult> {
    const [tombstones, similarCount] = await Promise.all([
      this.tombstonesService.findSimilar(tombstoneId, limit),
      this.tombstonesService.countSimilar(tombstoneId),
    ]);

    return {
      tombstones,
      similarCount,
    };
  }

  // 목록 조회: tombstones(first: 20, filter: {...})
  @Query(() => TombstoneConnection)
  @UseGuards(GqlAuthGuard)
  async myTombstones(
    @UserEntity() user: User,
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @Args('filter', { nullable: true }) filter?: MyTombstoneFilterInput,
  ) {
    return this.tombstonesService.findMyTombstones(
      user.id,
      clampFirst(first),
      after,
      filter,
    );
  }

  @Query(() => TombstoneConnection)
  @UseGuards(GqlOptionalAuthGuard)
  async ascendedTombstones(
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @Args('sort', { nullable: true }) sort?: AscendedSortInput,
    @Args('filter', { nullable: true }) filter?: AscendedFilterInput,
    @UserEntity() user?: User,
  ) {
    return this.tombstonesService.findAscended(
      clampFirst(first),
      after,
      sort?.field,
      filter?.minRespectCount,
      user?.id, // 본인 별은 항상 포함
    );
  }

  @Query(() => [Tombstone])
  async tombstonesByLocation(
    @Args('bounds') bounds: BoundsInput,
    @Args('limit', { type: () => Int, defaultValue: 100 }) limit: number,
  ) {
    return this.tombstonesService.findByLocation(
      bounds,
      clampLimit(limit, PAGINATION_LIMITS.MAX_MAP_LIMIT),
    );
  }

  @Query(() => [TombstoneMarker], {
    description: '지도 마커용 전역 경량 데이터 (Airbnb 스타일, 기본 5000개)',
  })
  async tombstoneMarkers(
    @Args('limit', { type: () => Int, defaultValue: 5000 }) limit: number,
  ) {
    return this.tombstonesService.findAllMarkers(limit);
  }

  // =============================
  // 지도 집계 쿼리
  // =============================

  @Query(() => [CountryAggregation], { description: '국가별 묘비 수 (줌 1-4)' })
  async tombstoneCountByCountry() {
    return this.tombstonesService.countByCountry();
  }

  @Query(() => [CityAggregation], { description: '도시별 묘비 수 (줌 5-8)' })
  async tombstoneCountByCity(
    @Args('bounds', { nullable: true }) bounds?: BoundsInput,
  ) {
    return this.tombstonesService.countByCity(bounds);
  }

  @Query(() => [DistrictAggregation], {
    description: '구/읍/면/동 별 묘비 수 (줌 9-12)',
  })
  async tombstoneCountByDistrict(
    @Args('bounds', { nullable: true }) bounds?: BoundsInput,
  ) {
    return this.tombstonesService.countByDistrict(bounds);
  }

  // =============================
  // Hot Spots (지도용, 줌 레벨별)
  // =============================

  @Query(() => [HotCountry], {
    description: '국가별 Hot Spots (줌 1-5) - 최근 헌화 수 기준',
  })
  async hotCountries(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('period', {
      type: () => HotPeriod,
      defaultValue: HotPeriod.THREE_DAYS,
    })
    period: HotPeriod,
  ) {
    return this.tombstonesService.getHotCountries(
      clampLimit(limit, PAGINATION_LIMITS.MAX_HOT_LIMIT),
      period,
    );
  }

  @Query(() => [HotCity], {
    description: '도시별 Hot Spots (줌 6-9) - 최근 헌화 수 기준',
  })
  async hotCities(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('period', {
      type: () => HotPeriod,
      defaultValue: HotPeriod.THREE_DAYS,
    })
    period: HotPeriod,
  ) {
    return this.tombstonesService.getHotCities(
      clampLimit(limit, PAGINATION_LIMITS.MAX_HOT_LIMIT),
      period,
    );
  }

  @Query(() => [HotPlace], {
    description: '장소별 Hot Spots (줌 10+) - 최근 헌화 수 기준',
  })
  async hotPlaces(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('period', {
      type: () => HotPeriod,
      defaultValue: HotPeriod.THREE_DAYS,
    })
    period: HotPeriod,
  ) {
    return this.tombstonesService.getHotPlaces(
      clampLimit(limit, PAGINATION_LIMITS.MAX_HOT_LIMIT),
      period,
    );
  }

  // =============================
  // Hot Right Now (사이드바용)
  // =============================

  @Query(() => [Tombstone], {
    description: '최근 1시간 내 가장 인기 있는 묘비 (전역, 필터 무관)',
  })
  async hotTombstones(
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ) {
    return this.tombstonesService.getHotTombstones(
      clampLimit(limit, PAGINATION_LIMITS.MAX_HOT_LIMIT),
    );
  }

  @Query(() => [Tombstone], {
    description: '뷰포트 내 인기 묘비 (Hot in View용)',
  })
  async hotTombstonesByBounds(
    @Args('bounds') bounds: BoundsInput,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ) {
    return this.tombstonesService.getHotTombstonesByBounds(
      bounds,
      clampLimit(limit, PAGINATION_LIMITS.MAX_HOT_LIMIT),
    );
  }

  @Query(() => TodayStats, { description: '오늘 통계 (묘비 수, Respect 수)' })
  async todayStats() {
    return this.tombstonesService.getTodayStats();
  }

  @Query(() => [Tombstone], {
    description:
      '관련 게시물 추천 (로그인: Respect 기반 + 해시태그, 비로그인: 해시태그/스타일)',
  })
  @UseGuards(GqlOptionalAuthGuard)
  async relatedTombstones(
    @Args('tombstoneId') tombstoneId: string,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset: number,
    @UserEntity() user?: User,
  ) {
    return this.tombstonesService.getRelatedTombstones(
      tombstoneId,
      user?.id,
      clampLimit(limit, PAGINATION_LIMITS.MAX_RELATED_LIMIT),
      clampOffset(offset),
    );
  }

  // =============================
  // Mutations
  // =============================

  @Mutation(() => Tombstone)
  @UseGuards(GqlAuthGuard)
  async createTombstone(
    @UserEntity() user: User,
    @Args('input') input: CreateTombstoneInput,
  ) {
    const tombstone = await this.tombstonesService.create(user.id, input);

    // 실시간 알림: 새 묘비 생성됨
    // Subscription에서는 @ResolveField가 자동 실행되지 않으므로 location을 직접 구성
    const tombstoneWithLocation = {
      ...tombstone,
      location: tombstone.locationName
        ? {
            name: tombstone.locationName,
            lat: tombstone.latitude,
            lng: tombstone.longitude,
            continent: tombstone.continent,
            country: tombstone.country,
            state: tombstone.state,
            city: tombstone.city,
            district: tombstone.district,
            postcode: tombstone.postcode,
            address: tombstone.address,
          }
        : null,
    };
    this.pubSub.publish(TOMBSTONE_CREATED, {
      tombstoneCreated: tombstoneWithLocation,
    });

    return tombstone;
  }

  @Mutation(() => Tombstone)
  @UseGuards(GqlAuthGuard)
  async updateTombstone(
    @UserEntity() user: User,
    @Args('id') id: string,
    @Args('input') input: UpdateTombstoneInput,
  ) {
    return this.tombstonesService.update(id, user.id, input);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteTombstone(@UserEntity() user: User, @Args('id') id: string) {
    return this.tombstonesService.delete(id, user.id);
  }

  @Mutation(() => Tombstone)
  @UseGuards(GqlAuthGuard)
  async ascendTombstone(
    @UserEntity() user: User,
    @Args('id') id: string,
    @Args('input', { nullable: true }) input?: AscendTombstoneInput,
  ) {
    const tombstone = await this.tombstonesService.ascend(
      id,
      user.id,
      input?.story,
      input?.imageUrl,
    );

    // 실시간 알림: 묘비 승천됨
    const tombstoneWithLocation = {
      ...tombstone,
      location: tombstone.locationName
        ? {
            name: tombstone.locationName,
            lat: tombstone.latitude,
            lng: tombstone.longitude,
            continent: tombstone.continent,
            country: tombstone.country,
            state: tombstone.state,
            city: tombstone.city,
            district: tombstone.district,
            postcode: tombstone.postcode,
            address: tombstone.address,
          }
        : null,
    };
    this.pubSub.publish(TOMBSTONE_ASCENDED, {
      tombstoneAscended: tombstoneWithLocation,
    });

    return tombstone;
  }

  @Mutation(() => RespectResult)
  @UseGuards(GqlAuthGuard)
  async toggleRespect(
    @UserEntity() user: User,
    @Args('tombstoneId') tombstoneId: string,
  ) {
    return this.tombstonesService.toggleRespect(tombstoneId, user.id);
  }

  @Mutation(() => Tombstone)
  @UseGuards(GqlAuthGuard)
  async saveAiData(
    @UserEntity() user: User,
    @Args('tombstoneId') tombstoneId: string,
    @Args('aiComfortMessage') aiComfortMessage: string,
    @Args('similarCountSnapshot', { type: () => Int, nullable: true })
    similarCountSnapshot?: number,
  ) {
    return this.tombstonesService.saveAiData(
      tombstoneId,
      user.id,
      aiComfortMessage,
      similarCountSnapshot,
    );
  }

  // =============================
  // Field Resolvers
  // =============================

  @ResolveField(() => Location, { nullable: true })
  location(@Parent() tombstone: PrismaTombstone): Location | null {
    if (!tombstone.locationName) {
      return null;
    }
    return {
      name: tombstone.locationName,
      lat: tombstone.latitude ?? undefined,
      lng: tombstone.longitude ?? undefined,
      continent: tombstone.continent ?? undefined,
      country: tombstone.country ?? undefined,
      state: tombstone.state ?? undefined,
      city: tombstone.city ?? undefined,
      district: tombstone.district ?? undefined,
      postcode: tombstone.postcode ?? undefined,
      address: tombstone.address ?? undefined,
      googlePlaceId: tombstone.googlePlaceId ?? undefined,
      placeName: tombstone.placeName ?? undefined,
    };
  }

  @ResolveField(() => Boolean)
  async hasRespected(
    @Parent() tombstone: PrismaTombstone,
    @UserEntity() user?: User,
  ): Promise<boolean> {
    if (!user) return false;
    // DataLoader를 사용하여 N+1 쿼리 문제 해결
    return this.respectLoader.load(tombstone.id, user.id);
  }

  @ResolveField(() => Boolean)
  isOwner(
    @Parent() tombstone: PrismaTombstone,
    @UserEntity() user?: User,
  ): boolean {
    if (!user) return false;
    return tombstone.authorId === user.id;
  }

  @ResolveField(() => Place, {
    nullable: true,
    description: '연결된 Place (POI)',
  })
  async place(@Parent() tombstone: PrismaTombstone): Promise<Place | null> {
    if (!tombstone.placeId) return null;
    // DataLoader를 사용하여 N+1 쿼리 문제 해결
    return this.placeLoader.load(tombstone.placeId);
  }

  @ResolveField(() => String, {
    nullable: true,
    description: '작성자 프로필 이미지 URL',
  })
  async avatarUrl(
    @Parent() tombstone: PrismaTombstone,
  ): Promise<string | null> {
    if (!tombstone.authorId) return null;
    const author = await this.tombstonesService.getAuthor(tombstone.authorId);
    return author?.avatarUrl ?? null;
  }
}
