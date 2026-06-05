import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'nestjs-prisma';

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(private prisma: PrismaService) {}

  async getUserStats(userId: string) {
    // 병렬로 3개 쿼리 실행
    const [buriedCount, ascendedCount, aggregation] = await Promise.all([
      // 내 묘비 총 개수
      this.prisma.tombstone.count({
        where: { authorId: userId },
      }),
      // 극복한 묘비 개수
      this.prisma.tombstone.count({
        where: {
          authorId: userId,
          isAscended: true,
        },
      }),
      // 받은 총 경의 수 (DB aggregation 사용)
      this.prisma.tombstone.aggregate({
        where: { authorId: userId },
        _sum: { respectCount: true },
      }),
    ]);

    return {
      buriedCount,
      ascendedCount,
      totalRespects: aggregation._sum.respectCount ?? 0,
    };
  }
}
