import { Args, Int, Query, Resolver } from '@nestjs/graphql';

import { HashtagsService } from './hashtags.service';
import { TrendingHashtag } from './models/trending-hashtag.model';
import { TrendingTombstone } from './models/trending-tombstone.model';

@Resolver()
export class HashtagsResolver {
  constructor(private readonly hashtagsService: HashtagsService) {}

  @Query(() => [TrendingHashtag])
  async trendingHashtags(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ) {
    return this.hashtagsService.getTrending(limit);
  }

  @Query(() => [TrendingHashtag], {
    description: '특정 국가의 트렌딩 해시태그',
  })
  async trendingHashtagsByCountry(
    @Args('country') country: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ) {
    return this.hashtagsService.getTrendingByCountry(country, limit);
  }

  @Query(() => [TrendingHashtag], {
    description: '카테고리별 트렌딩 해시태그',
  })
  async trendingHashtagsByCategory(
    @Args('category') category: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ) {
    return this.hashtagsService.getTrendingByCategory(category, limit);
  }

  @Query(() => [TrendingTombstone], {
    description: '트렌딩 해시태그가 달린 인기 묘비',
  })
  async trendingTombstones(
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ) {
    return this.hashtagsService.getTrendingTombstones(limit);
  }

  @Query(() => [String], {
    description: '사용 가능한 해시태그 카테고리 목록',
  })
  async hashtagCategories() {
    return this.hashtagsService.getCategories();
  }

  @Query(() => [String])
  async searchHashtags(
    @Args('query') query: string,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ) {
    return this.hashtagsService.search(query, limit);
  }
}
