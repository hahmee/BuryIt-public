import {
  Args,
  Float,
  Int,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';

import { TrendingHashtag } from '../hashtags/models/trending-hashtag.model';
import {
  BoundsInput,
  TombstoneSortInput,
} from '../tombstones/dto/tombstone-filter.input';
import { TombstoneConnection } from '../tombstones/models/tombstone-connection.model';
import { PlaceFilterInput, PlaceSortInput } from './dto/place-filter.input';
import { PlaceConnection } from './models/place-connection.model';
import {
  NearbyPlaceSource,
  NearbyPopularPlacesResult,
  Place,
} from './models/place.model';
import { PlacesService } from './places.service';

function clampFirst(first: number, max = 50): number {
  return Math.min(Math.max(first, 1), max);
}

@Resolver(() => Place)
export class PlacesResolver {
  constructor(private readonly placesService: PlacesService) {}

  // === Queries ===

  @Query(() => Place, { nullable: true, description: '단일 Place 조회' })
  async place(@Args('id') id: string): Promise<Place | null> {
    try {
      return await this.placesService.findOne(id);
    } catch {
      return null;
    }
  }

  @Query(() => Place, {
    nullable: true,
    description: 'Google placeId로 Place 조회',
  })
  async placeByGoogleId(
    @Args('googlePlaceId') googlePlaceId: string,
  ): Promise<Place | null> {
    return this.placesService.findByGooglePlaceId(googlePlaceId);
  }

  @Query(() => Place, {
    nullable: true,
    description: 'slug로 Place 조회',
  })
  async placeBySlug(@Args('slug') slug: string): Promise<Place | null> {
    return this.placesService.findBySlug(slug);
  }

  @Query(() => PlaceConnection, { description: 'Place 목록' })
  async places(
    @Args('first', { type: () => Int, defaultValue: 20 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @Args('filter', { nullable: true }) filter?: PlaceFilterInput,
    @Args('sort', { nullable: true }) sort?: PlaceSortInput,
  ): Promise<PlaceConnection> {
    return this.placesService.findMany(clampFirst(first), after, filter, sort);
  }

  @Query(() => [Place], { description: '인기 장소 TOP N' })
  async popularPlaces(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('filter', { nullable: true }) filter?: PlaceFilterInput,
  ): Promise<Place[]> {
    return this.placesService.getPopular(Math.min(limit, 50), filter);
  }

  @Query(() => [Place], {
    description: '인기 POI TOP N (지역/행정구역 제외, Place 페이지용)',
  })
  async popularPOIs(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
    @Args('filter', { nullable: true }) filter?: PlaceFilterInput,
  ): Promise<Place[]> {
    return this.placesService.getPopularPOIs(Math.min(limit, 50), filter);
  }

  @Query(() => [Place], { description: '뷰포트 내 인기 장소 (Hot in View)' })
  async hotPlacesByBounds(
    @Args('bounds') bounds: BoundsInput,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ): Promise<Place[]> {
    return this.placesService.getHotPlacesByBounds(bounds, Math.min(limit, 20));
  }

  @Query(() => NearbyPopularPlacesResult, {
    description: 'Near Me 인기 장소 (5km 내 → 같은 나라 → 전체 fallback)',
  })
  async nearbyPopularPlaces(
    @Args('lat', { type: () => Float }) lat: number,
    @Args('lng', { type: () => Float }) lng: number,
    @Args('country', { nullable: true }) country?: string,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit?: number,
  ): Promise<NearbyPopularPlacesResult> {
    const result = await this.placesService.getNearbyPopularPlaces(
      lat,
      lng,
      country,
      Math.min(limit || 5, 10),
    );

    return {
      places: result.places,
      source: result.source as NearbyPlaceSource,
    };
  }

  // === Field Resolvers ===

  @ResolveField(() => [TrendingHashtag], {
    description: '이 장소의 트렌딩 해시태그',
  })
  async trendingHashtags(
    @Parent() place: Place,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ): Promise<TrendingHashtag[]> {
    return this.placesService.getTrendingHashtags(
      place.id,
      Math.min(limit, 20),
    );
  }

  @ResolveField(() => TombstoneConnection, {
    description: '이 장소의 Tombstone 목록',
  })
  async tombstones(
    @Parent() place: Place,
    @Args('first', { type: () => Int, defaultValue: 10 }) first: number,
    @Args('after', { nullable: true }) after?: string,
    @Args('sort', { nullable: true }) sort?: TombstoneSortInput,
  ): Promise<TombstoneConnection> {
    return this.placesService.getTombstones(
      place.id,
      clampFirst(first),
      after,
      sort,
    ) as unknown as TombstoneConnection;
  }

  @ResolveField(() => Int, {
    description: '오늘 추가된 묘비 수',
  })
  async todayBuriedCount(@Parent() place: Place): Promise<number> {
    return this.placesService.getTodayBuriedCount(place.id);
  }

  @ResolveField(() => Int, {
    description: '별로 승천한 묘비 수',
  })
  async ascendedCount(@Parent() place: Place): Promise<number> {
    return this.placesService.getAscendedCount(place.id);
  }

  @ResolveField(() => Int, {
    description: '묻혀있는 묘비 수 (isAscended: false)',
  })
  async buriedCount(@Parent() place: Place): Promise<number> {
    return this.placesService.getBuriedCount(place.id);
  }
}
