import DataLoader from 'dataloader';
import { Injectable, Scope } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';

/**
 * RespectLoader - N+1 쿼리 문제 해결용 DataLoader
 *
 * hasRespected ResolveField에서 각 tombstone마다 개별 쿼리를 실행하는 대신,
 * 배치로 한 번에 조회하여 성능을 개선합니다.
 *
 * Request-scoped로 설정하여 각 요청마다 새로운 인스턴스가 생성됩니다.
 */
@Injectable({ scope: Scope.REQUEST })
export class RespectLoader {
  private loader: DataLoader<string, boolean> | null = null;
  private currentUserId: string | null = null;

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 특정 사용자에 대한 DataLoader 초기화
   * @param userId 사용자 ID
   */
  initForUser(userId: string): DataLoader<string, boolean> {
    if (this.loader && this.currentUserId === userId) {
      return this.loader;
    }

    this.currentUserId = userId;
    this.loader = new DataLoader<string, boolean>(
      async (tombstoneIds: readonly string[]) => {
        // 한 번의 쿼리로 해당 사용자가 respect한 모든 tombstone 조회
        const respects = await this.prisma.respect.findMany({
          where: {
            userId,
            tombstoneId: { in: [...tombstoneIds] },
          },
          select: { tombstoneId: true },
        });

        // Set으로 변환하여 O(1) 조회
        const respectedSet = new Set(respects.map((r) => r.tombstoneId));

        // 요청된 순서대로 결과 반환
        return tombstoneIds.map((id) => respectedSet.has(id));
      },
      {
        // 캐시 활성화 (동일 요청 내에서 같은 tombstoneId는 재조회 안함)
        cache: true,
      },
    );

    return this.loader;
  }

  /**
   * 특정 tombstone에 대한 hasRespected 조회
   * @param tombstoneId 묘비 ID
   * @param userId 사용자 ID
   */
  async load(tombstoneId: string, userId: string): Promise<boolean> {
    const loader = this.initForUser(userId);
    return loader.load(tombstoneId);
  }

  /**
   * 여러 tombstone에 대한 hasRespected 일괄 조회
   * @param tombstoneIds 묘비 ID 배열
   * @param userId 사용자 ID
   */
  async loadMany(tombstoneIds: string[], userId: string): Promise<boolean[]> {
    const loader = this.initForUser(userId);
    const results = await loader.loadMany(tombstoneIds);
    // Error 타입 필터링 (DataLoader가 반환할 수 있음)
    return results.map((r) => (r instanceof Error ? false : r));
  }
}
