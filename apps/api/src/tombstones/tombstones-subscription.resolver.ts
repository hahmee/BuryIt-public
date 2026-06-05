import { Inject } from '@nestjs/common';
import { Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';

import { PUB_SUB } from '../common/pubsub/pubsub.module';
import { Tombstone } from './models/tombstone.model';

// Subscription 이벤트 상수
const TOMBSTONE_CREATED = 'tombstoneCreated';
const TOMBSTONE_ASCENDED = 'tombstoneAscended';

/**
 * Subscription 전용 Resolver (Singleton)
 * DataLoader를 사용하는 메인 Resolver는 request-scoped이므로
 * Subscription은 별도 singleton resolver로 분리
 */
@Resolver(() => Tombstone)
export class TombstonesSubscriptionResolver {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Inject(PUB_SUB) private readonly pubSub: PubSub<any>,
  ) {}

  @Subscription(() => Tombstone, {
    description: '새 묘비가 생성될 때 실시간 알림',
  })
  tombstoneCreated() {
    return this.pubSub.asyncIterableIterator(TOMBSTONE_CREATED);
  }

  @Subscription(() => Tombstone, {
    description: '묘비가 승천(Ascend)될 때 실시간 알림',
  })
  tombstoneAscended() {
    return this.pubSub.asyncIterableIterator(TOMBSTONE_ASCENDED);
  }
}
