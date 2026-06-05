import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '검색된 해시태그' })
export class SearchedHashtag {
  @Field({ description: '해시태그 이름' })
  tag: string;

  @Field(() => Int, { description: '사용 횟수' })
  usageCount: number;
}

@ObjectType({ description: '검색된 묘비' })
export class SearchedTombstone {
  @Field()
  id: string;

  @Field()
  title: string;

  @Field()
  story: string;

  @Field()
  burialStyle: string;

  @Field()
  anonymousName: string;

  @Field(() => Int)
  respectCount: number;

  @Field(() => [String])
  hashtags: string[];
}

@ObjectType({ description: '통합 검색 결과' })
export class SearchResult {
  @Field(() => [SearchedHashtag], { description: '검색된 해시태그 목록' })
  hashtags: SearchedHashtag[];

  @Field(() => [SearchedTombstone], { description: '검색된 묘비 목록' })
  tombstones: SearchedTombstone[];
}
