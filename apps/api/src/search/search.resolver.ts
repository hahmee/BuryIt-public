import { Args, Int, Query, Resolver } from '@nestjs/graphql';

import { SearchResult } from './models/search-result.model';
import { SearchService } from './search.service';

@Resolver()
export class SearchResolver {
  constructor(private readonly searchService: SearchService) {}

  @Query(() => SearchResult, { description: '통합 검색 (해시태그 + 묘비)' })
  async search(
    @Args('query') query: string,
    @Args('hashtagLimit', { type: () => Int, defaultValue: 5 })
    hashtagLimit: number,
    @Args('tombstoneLimit', { type: () => Int, defaultValue: 5 })
    tombstoneLimit: number,
  ) {
    return this.searchService.search(query, hashtagLimit, tombstoneLimit);
  }
}
