import { Field, ObjectType } from '@nestjs/graphql';

import { PageInfo } from '../../common/pagination/page-info.model';
import { Comment } from './comment.model';

@ObjectType()
export class CommentEdge {
  @Field(() => Comment)
  node: Comment;

  @Field(() => String)
  cursor: string;
}

@ObjectType()
export class CommentConnection {
  @Field(() => [CommentEdge])
  edges: CommentEdge[];

  @Field(() => PageInfo)
  pageInfo: PageInfo;
}
