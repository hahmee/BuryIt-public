import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class SimilarTombstone {
  @Field(() => String)
  id: string;

  @Field(() => String)
  title: string;

  @Field(() => String)
  story: string;

  @Field(() => Float)
  similarity: number;

  @Field(() => Int)
  respectCount: number;
}

@ObjectType()
export class SimilarTombstonesResult {
  @Field(() => [SimilarTombstone])
  tombstones: SimilarTombstone[];

  @Field(() => Int)
  similarCount: number;
}
