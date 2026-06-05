import DataLoader from 'dataloader';
import { Injectable, Scope } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';
import { Place } from '@prisma/client';

/**
 * PlaceLoader - N+1 쿼리 문제 해결용 DataLoader
 *
 * place ResolveField에서 각 tombstone마다 개별 쿼리를 실행하는 대신,
 * 배치로 한 번에 조회하여 성능을 개선합니다.
 *
 * Request-scoped로 설정하여 각 요청마다 새로운 인스턴스가 생성됩니다.
 */
@Injectable({ scope: Scope.REQUEST })
export class PlaceLoader {
  private loader: DataLoader<string, Place | null>;

  constructor(private readonly prisma: PrismaService) {
    this.loader = new DataLoader<string, Place | null>(
      async (placeIds: readonly string[]) => {
        // 한 번의 쿼리로 모든 Place 조회
        const places = await this.prisma.place.findMany({
          where: {
            id: { in: [...placeIds] },
          },
        });

        // Map으로 변환하여 O(1) 조회
        const placeMap = new Map(places.map((p) => [p.id, p]));

        // 요청된 순서대로 결과 반환 (없으면 null)
        return placeIds.map((id) => placeMap.get(id) ?? null);
      },
      {
        // 캐시 활성화 (동일 요청 내에서 같은 placeId는 재조회 안함)
        cache: true,
      },
    );
  }

  /**
   * 특정 Place 조회
   * @param placeId Place ID
   */
  async load(placeId: string): Promise<Place | null> {
    return this.loader.load(placeId);
  }

  /**
   * 여러 Place 일괄 조회
   * @param placeIds Place ID 배열
   */
  async loadMany(placeIds: string[]): Promise<(Place | null)[]> {
    const results = await this.loader.loadMany(placeIds);
    // Error 타입 필터링 (DataLoader가 반환할 수 있음)
    return results.map((r) => (r instanceof Error ? null : r));
  }
}
