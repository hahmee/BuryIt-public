import { Injectable, Logger } from '@nestjs/common';
import { Constellation, Tombstone } from '@prisma/client';
import { PrismaService } from 'nestjs-prisma';

import { Constellation as ConstellationModel } from './models/constellation.model';
import { Star } from './models/star.model';

// =============================
// Constants
// =============================

/** 계절별 별자리 이름 템플릿 (프론트엔드 템플릿과 일치해야 함) */
const CONSTELLATION_NAMES: Record<number, readonly string[]> = {
  0: ['Leo', 'Virgo', 'Bootes', 'Corona', 'Corvus'], // 봄 (3-5월)
  1: ['Cassiopeia', 'Cygnus', 'Lyra', 'Aquila', 'Sagittarius'], // 여름 (6-8월)
  2: ['Draco', 'Pegasus', 'Andromeda', 'Perseus', 'Delphinus'], // 가을 (9-11월)
  3: ['Ursa Major', 'Gemini', 'Taurus', 'Orion', 'Canis Major'], // 겨울 (12-2월)
} as const;

/** 별자리당 최대 별 개수 */
const MAX_STARS_PER_CONSTELLATION = 7;

/** 별자리로 표시되기 위한 최소 별 개수 */
const MIN_STARS_FOR_CONSTELLATION = 3;

/** 별자리 템플릿 (프론트엔드와 동일) - 2D 정규화 좌표 */
interface ConstellationTemplate {
  name: string;
  points: number[][]; // [x, y] 0~1 정규화 좌표
}

const CONSTELLATION_TEMPLATES: Record<string, ConstellationTemplate> = {
  // 7 stars
  'Ursa Major': {
    name: 'Ursa Major',
    points: [
      [0, 0],
      [0.2, 0.05],
      [0.4, 0],
      [0.6, 0.1],
      [0.7, 0.3],
      [0.85, 0.45],
      [1, 0.6],
    ],
  },
  Orion: {
    name: 'Orion',
    points: [
      [0.3, 0],
      [0.7, 0],
      [0.5, 0.3],
      [0.2, 0.5],
      [0.5, 0.5],
      [0.8, 0.5],
      [0.5, 1],
    ],
  },
  Draco: {
    name: 'Draco',
    points: [
      [0, 0.3],
      [0.15, 0.1],
      [0.35, 0.2],
      [0.5, 0.4],
      [0.4, 0.6],
      [0.6, 0.7],
      [0.8, 0.6],
      [1, 0.8],
    ],
  },
  Sagittarius: {
    name: 'Sagittarius',
    points: [
      [0.3, 0],
      [0.7, 0],
      [0.8, 0.3],
      [0.7, 0.5],
      [0.3, 0.5],
      [0.2, 0.3],
      [0, 0.4],
      [1, 0.4],
    ],
  },
  // 6 stars
  Leo: {
    name: 'Leo',
    points: [
      [0.2, 0],
      [0, 0.3],
      [0.3, 0.4],
      [0.5, 0.3],
      [0.8, 0.5],
      [1, 0.8],
    ],
  },
  Corona: {
    name: 'Corona',
    points: [
      [0, 0.5],
      [0.2, 0.2],
      [0.5, 0],
      [0.8, 0.2],
      [1, 0.5],
      [0.5, 0.7],
    ],
  },
  Gemini: {
    name: 'Gemini',
    points: [
      [0.2, 0],
      [0.8, 0],
      [0.25, 0.4],
      [0.75, 0.4],
      [0.3, 0.8],
      [0.7, 0.8],
    ],
  },
  Perseus: {
    name: 'Perseus',
    points: [
      [0.5, 0],
      [0.4, 0.25],
      [0.3, 0.5],
      [0.5, 0.5],
      [0.7, 0.7],
      [0.2, 0.9],
    ],
  },
  // 5 stars
  Cassiopeia: {
    name: 'Cassiopeia',
    points: [
      [0, 0.3],
      [0.25, 0],
      [0.5, 0.4],
      [0.75, 0],
      [1, 0.3],
    ],
  },
  Cygnus: {
    name: 'Cygnus',
    points: [
      [0.5, 0],
      [0, 0.5],
      [0.5, 0.5],
      [1, 0.5],
      [0.5, 1],
    ],
  },
  Lyra: {
    name: 'Lyra',
    points: [
      [0.5, 0],
      [0, 0.6],
      [0.5, 0.8],
      [1, 0.6],
    ],
  },
  Aquila: {
    name: 'Aquila',
    points: [
      [0.5, 0],
      [0.2, 0.4],
      [0.5, 0.5],
      [0.8, 0.4],
      [0.5, 1],
    ],
  },
  Bootes: {
    name: 'Bootes',
    points: [
      [0.5, 0],
      [0.2, 0.35],
      [0.8, 0.35],
      [0.3, 0.7],
      [0.7, 0.7],
    ],
  },
  Virgo: {
    name: 'Virgo',
    points: [
      [0.3, 0],
      [0.7, 0],
      [0.5, 0.4],
      [0.5, 0.7],
      [0.5, 1],
    ],
  },
  Taurus: {
    name: 'Taurus',
    points: [
      [0, 0.2],
      [0.3, 0.4],
      [0.5, 0.5],
      [0.7, 0.4],
      [1, 0.2],
    ],
  },
  Andromeda: {
    name: 'Andromeda',
    points: [
      [0, 0.5],
      [0.3, 0.5],
      [0.5, 0.5],
      [0.7, 0.3],
      [1, 0.7],
    ],
  },
  Delphinus: {
    name: 'Delphinus',
    points: [
      [0.5, 0],
      [0.2, 0.4],
      [0.8, 0.4],
      [0.5, 0.7],
      [0.5, 1],
    ],
  },
  'Canis Major': {
    name: 'Canis Major',
    points: [
      [0.5, 0],
      [0.3, 0.3],
      [0.7, 0.3],
      [0.2, 0.7],
      [0.8, 0.7],
    ],
  },
  // 4 stars
  Corvus: {
    name: 'Corvus',
    points: [
      [0.3, 0],
      [0.7, 0],
      [0, 0.7],
      [1, 0.7],
    ],
  },
  Pegasus: {
    name: 'Pegasus',
    points: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
  },
};

/** 별자리 크기 (구면 좌표 기준, 도 단위) */
const CONSTELLATION_SIZE_DEG = 15;

/** 구면 좌표 설정 */
const SPHERICAL_CONFIG = {
  PHI_MIN: 0.2 * Math.PI, // 극지방 피하기
  PHI_MAX: 0.8 * Math.PI,
  PHI_CENTER: Math.PI / 2, // 적도
} as const;

// =============================
// Service
// =============================

@Injectable()
export class ConstellationsService {
  private readonly logger = new Logger(ConstellationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 모든 별자리 조회 (DB에서 직접)
   * - 별이 3개 이상인 별자리만 정상 반환
   * - 별이 3개 미만인 별자리의 별들은 Wandering Stars로
   * - constellationId가 null인 별들도 Wandering Stars로
   */
  async findAll(userId?: string): Promise<ConstellationModel[]> {
    const [constellations, unassignedStars] = await Promise.all([
      this.prisma.constellation.findMany({
        include: {
          stars: {
            orderBy: { ascendedAt: 'asc' },
          },
        },
        orderBy: [{ season: 'asc' }, { createdAt: 'asc' }],
      }),
      // 미배정 별들 (constellationId가 null인 ascended 묘비)
      this.prisma.tombstone.findMany({
        where: { isAscended: true, constellationId: null },
        orderBy: { ascendedAt: 'asc' },
      }),
    ]);

    const completeConstellations: ConstellationModel[] = [];
    const wanderingStarsList: Star[] = [];

    // 별자리 분류: 3개 이상 → 정상, 미만 → Wandering Stars로
    for (const c of constellations) {
      if (c.stars.length >= MIN_STARS_FOR_CONSTELLATION) {
        completeConstellations.push(this.toConstellationModel(c, userId));
      } else {
        // 미완성 별자리의 별들을 Wandering Stars에 추가
        wanderingStarsList.push(
          ...c.stars.map((t) => this.toStarModel(t, userId)),
        );
      }
    }

    // 미배정 별들도 Wandering Stars에 추가
    wanderingStarsList.push(
      ...unassignedStars.map((t) => this.toStarModel(t, userId)),
    );

    // Wandering Stars 그룹 추가 (별이 있을 때만)
    if (wanderingStarsList.length > 0) {
      const totalRespects = wanderingStarsList.reduce(
        (sum, s) => sum + s.respectCount,
        0,
      );
      completeConstellations.push({
        id: 'wandering',
        name: 'Wandering Stars',
        baseName: 'unassigned', // 프론트 호환
        totalRespects,
        stars: wanderingStarsList,
      });
    }

    return completeConstellations;
  }

  /**
   * 묘비 승천 시 별자리 배정 (트랜잭션 보장)
   * - 템플릿 슬롯 기반으로 위치 계산
   */
  async assignToConstellation(
    tombstoneId: string,
    ascendedAt: Date,
    respectCount: number,
  ): Promise<{
    starTheta: number;
    starPhi: number;
    starSlot: number;
    constellationId: string;
  }> {
    const season = this.getSeason(ascendedAt);

    // 트랜잭션으로 원자성 보장
    const result = await this.prisma.$transaction(async (tx) => {
      // 빈 자리 있는 별자리 찾기
      let constellation = await this.findAvailableConstellationTx(tx, season);

      // 없으면 새 별자리 생성
      if (!constellation) {
        constellation = await this.createConstellationTx(tx, season);
      }

      // 사용 중인 슬롯 확인
      const usedSlots = await tx.tombstone.findMany({
        where: { constellationId: constellation.id },
        select: { starSlot: true },
      });
      const usedSlotSet = new Set(
        usedSlots.map((t) => t.starSlot).filter((s) => s !== null),
      );

      // 다음 빈 슬롯 찾기
      let starSlot = 0;
      while (
        usedSlotSet.has(starSlot) &&
        starSlot < MAX_STARS_PER_CONSTELLATION
      ) {
        starSlot++;
      }

      // 템플릿 기반 좌표 계산
      const { theta, phi } = this.calculateSlotPosition(
        constellation.baseName,
        starSlot,
        season,
        constellation.id,
      );

      // Tombstone 업데이트
      await tx.tombstone.update({
        where: { id: tombstoneId },
        data: {
          starTheta: theta,
          starPhi: phi,
          starSlot,
          constellationId: constellation.id,
        },
      });

      // 별자리 starCount, totalRespects 업데이트
      await tx.constellation.update({
        where: { id: constellation.id },
        data: {
          starCount: { increment: 1 },
          totalRespects: { increment: respectCount },
        },
      });

      return { constellation, theta, phi, starSlot };
    });

    this.logger.log(
      `Assigned tombstone ${tombstoneId} to ${result.constellation.name} slot ${
        result.starSlot
      } (θ=${result.theta.toFixed(2)}, φ=${result.phi.toFixed(2)})`,
    );

    return {
      starTheta: result.theta,
      starPhi: result.phi,
      starSlot: result.starSlot,
      constellationId: result.constellation.id,
    };
  }

  /**
   * 별자리의 totalRespects 업데이트
   */
  async updateConstellationRespects(constellationId: string): Promise<void> {
    const sum = await this.prisma.tombstone.aggregate({
      where: { constellationId },
      _sum: { respectCount: true },
    });

    await this.prisma.constellation.update({
      where: { id: constellationId },
      data: { totalRespects: sum._sum.respectCount ?? 0 },
    });
  }

  /**
   * 기존 ascended 데이터 마이그레이션 (배치 처리)
   */
  async migrateExistingAscended(): Promise<number> {
    const tombstones = await this.prisma.tombstone.findMany({
      where: { isAscended: true, constellationId: null },
      orderBy: { ascendedAt: 'asc' },
      select: { id: true, ascendedAt: true, respectCount: true },
    });

    this.logger.log(`Migrating ${tombstones.length} tombstones...`);

    let count = 0;
    for (const t of tombstones) {
      if (!t.ascendedAt) continue;

      await this.assignToConstellation(t.id, t.ascendedAt, t.respectCount);
      count++;

      if (count % 50 === 0) {
        this.logger.log(`  Progress: ${count}/${tombstones.length}`);
      }
    }

    this.logger.log(`Migration complete: ${count} tombstones`);
    return count;
  }

  /**
   * 기존 별자리들의 starCount 동기화
   */
  async syncStarCounts(): Promise<number> {
    const constellations = await this.prisma.constellation.findMany({
      select: { id: true },
    });

    for (const c of constellations) {
      const starCount = await this.prisma.tombstone.count({
        where: { constellationId: c.id },
      });

      await this.prisma.constellation.update({
        where: { id: c.id },
        data: { starCount },
      });
    }

    this.logger.log(
      `Synced starCount for ${constellations.length} constellations`,
    );
    return constellations.length;
  }

  /**
   * 기존 별자리 baseName 마이그레이션
   * 프론트엔드 템플릿과 일치하도록 업데이트
   */
  async migrateConstellationBaseNames(): Promise<number> {
    // 이전 baseName → 새 baseName 매핑
    const BASENAME_MIGRATION_MAP: Record<string, string> = {
      // 봄 (season 0)
      Hydra: 'Bootes',
      // 가을 (season 2)
      Phoenix: 'Perseus',
      Sculptor: 'Delphinus',
      // 겨울 (season 3)
      Ursa: 'Ursa Major',
      Auriga: 'Orion',
      Canis: 'Canis Major',
    };

    const oldBaseNames = Object.keys(BASENAME_MIGRATION_MAP);

    // 마이그레이션이 필요한 별자리 찾기
    const constellationsToMigrate = await this.prisma.constellation.findMany({
      where: { baseName: { in: oldBaseNames } },
    });

    if (constellationsToMigrate.length === 0) {
      this.logger.log('No constellations need baseName migration');
      return 0;
    }

    this.logger.log(
      `Migrating ${constellationsToMigrate.length} constellation baseNames...`,
    );

    let migratedCount = 0;
    for (const c of constellationsToMigrate) {
      const newBaseName = BASENAME_MIGRATION_MAP[c.baseName];
      if (!newBaseName) continue;

      // baseName과 name 모두 업데이트
      const newName = c.name.replace(c.baseName, newBaseName);

      await this.prisma.constellation.update({
        where: { id: c.id },
        data: { baseName: newBaseName, name: newName },
      });

      this.logger.log(
        `  ${c.name} → ${newName} (baseName: ${c.baseName} → ${newBaseName})`,
      );
      migratedCount++;
    }

    this.logger.log(
      `BaseName migration complete: ${migratedCount} constellations updated`,
    );
    return migratedCount;
  }

  /**
   * 기존 별들에 슬롯 인덱스 부여 및 위치 재계산
   * - ascendedAt 순서대로 슬롯 배정
   * - 템플릿 기반으로 좌표 재계산
   */
  async migrateStarSlots(): Promise<number> {
    const constellations = await this.prisma.constellation.findMany({
      include: {
        stars: {
          orderBy: { ascendedAt: 'asc' },
        },
      },
    });

    if (constellations.length === 0) {
      this.logger.log('No constellations to migrate');
      return 0;
    }

    this.logger.log(
      `Migrating star slots for ${constellations.length} constellations...`,
    );

    let totalUpdated = 0;

    for (const constellation of constellations) {
      const template = CONSTELLATION_TEMPLATES[constellation.baseName];
      if (!template) {
        this.logger.warn(
          `Template not found for ${constellation.baseName}, skipping`,
        );
        continue;
      }

      // 별들에 순서대로 슬롯 배정
      for (let i = 0; i < constellation.stars.length; i++) {
        const star = constellation.stars[i];
        const slotIndex = i;

        // 새 좌표 계산
        const { theta, phi } = this.calculateSlotPosition(
          constellation.baseName,
          slotIndex,
          constellation.season,
          constellation.id,
        );

        // 업데이트
        await this.prisma.tombstone.update({
          where: { id: star.id },
          data: {
            starSlot: slotIndex,
            starTheta: theta,
            starPhi: phi,
          },
        });

        totalUpdated++;
      }

      this.logger.log(
        `  ${constellation.name}: ${constellation.stars.length} stars updated`,
      );
    }

    this.logger.log(
      `Star slot migration complete: ${totalUpdated} stars updated`,
    );
    return totalUpdated;
  }

  /**
   * 미완성 별자리(3개 미만)의 별들을 이전 별자리에 합치기
   * 계절이 끝난 미완성 별자리 정리용
   */
  async mergeIncompleteConstellations(): Promise<number> {
    // 현재 계절
    const currentSeason = this.getSeason(new Date());

    // 미완성 별자리 찾기 (현재 계절 제외 - 아직 채워질 수 있음)
    const incompleteConstellations = await this.prisma.constellation.findMany({
      where: {
        starCount: { lt: MIN_STARS_FOR_CONSTELLATION },
        season: { not: currentSeason },
      },
      include: { stars: true },
      orderBy: { createdAt: 'asc' },
    });

    if (incompleteConstellations.length === 0) {
      this.logger.log('No incomplete constellations to merge');
      return 0;
    }

    let mergedCount = 0;

    for (const incomplete of incompleteConstellations) {
      if (incomplete.stars.length === 0) {
        // 별이 없으면 삭제
        await this.prisma.constellation.delete({
          where: { id: incomplete.id },
        });
        this.logger.log(`Deleted empty constellation: ${incomplete.name}`);
        continue;
      }

      // 같은 계절의 가장 최근 완성된 별자리 찾기
      let targetConstellation = await this.prisma.constellation.findFirst({
        where: {
          season: incomplete.season,
          starCount: { gte: MIN_STARS_FOR_CONSTELLATION },
          id: { not: incomplete.id },
        },
        orderBy: { createdAt: 'desc' },
      });

      // 같은 계절에 완성된 별자리가 없으면, 아무 완성된 별자리에 합치기
      if (!targetConstellation) {
        targetConstellation = await this.prisma.constellation.findFirst({
          where: {
            starCount: { gte: MIN_STARS_FOR_CONSTELLATION },
            id: { not: incomplete.id },
          },
          orderBy: { createdAt: 'desc' },
        });
      }

      if (!targetConstellation) {
        this.logger.warn(
          `No target constellation found for ${incomplete.name}`,
        );
        continue;
      }

      // 별들을 타겟 별자리로 이동
      await this.prisma.$transaction([
        this.prisma.tombstone.updateMany({
          where: { constellationId: incomplete.id },
          data: { constellationId: targetConstellation.id },
        }),
        this.prisma.constellation.update({
          where: { id: targetConstellation.id },
          data: {
            starCount: { increment: incomplete.stars.length },
            totalRespects: { increment: incomplete.totalRespects },
          },
        }),
        this.prisma.constellation.delete({ where: { id: incomplete.id } }),
      ]);

      this.logger.log(
        `Merged ${incomplete.name} (${incomplete.stars.length} stars) into ${targetConstellation.name}`,
      );
      mergedCount += incomplete.stars.length;
    }

    this.logger.log(`Merge complete: ${mergedCount} stars moved`);
    return mergedCount;
  }

  // =============================
  // Private: Transaction Helpers
  // =============================

  /**
   * 빈 자리 있는 별자리 찾기 (starCount 필드로 단일 쿼리)
   */
  private async findAvailableConstellationTx(
    tx: Parameters<Parameters<typeof this.prisma.$transaction>[0]>[0],
    season: number,
  ): Promise<Constellation | null> {
    return tx.constellation.findFirst({
      where: {
        season,
        starCount: { lt: MAX_STARS_PER_CONSTELLATION },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 새 별자리 생성 (트랜잭션 내)
   */
  private async createConstellationTx(
    tx: Parameters<Parameters<typeof this.prisma.$transaction>[0]>[0],
    season: number,
  ): Promise<Constellation> {
    const existingCount = await tx.constellation.count({ where: { season } });
    const namePool = CONSTELLATION_NAMES[season];
    const baseName = namePool[existingCount % namePool.length];
    const iteration = Math.floor(existingCount / namePool.length) + 1;
    const name =
      iteration === 1 ? baseName : `${baseName} ${toRomanNumeral(iteration)}`;

    const constellation = await tx.constellation.create({
      data: { name, baseName, season, totalRespects: 0 },
    });

    this.logger.log(`Created constellation: ${name} (season=${season})`);
    return constellation;
  }

  // =============================
  // Private: Coordinate Calculation
  // =============================

  /** 월에서 계절 반환 (0: 봄, 1: 여름, 2: 가을, 3: 겨울) */
  private getSeason(date: Date): number {
    const month = date.getMonth() + 1;
    if (month >= 3 && month <= 5) return 0;
    if (month >= 6 && month <= 8) return 1;
    if (month >= 9 && month <= 11) return 2;
    return 3;
  }

  /**
   * 별자리 중심 위치 계산
   * - 같은 baseName의 별자리들이 하늘에 고르게 분포하도록
   */
  private getConstellationCenter(
    baseName: string,
    season: number,
    constellationId: string,
  ): { centerTheta: number; centerPhi: number } {
    // 계절 범위: 각 계절이 π/2 범위를 차지
    const seasonStart = (season * Math.PI) / 2;
    const seasonRange = Math.PI / 2;

    // 별자리 이름 풀에서 인덱스 찾기
    const namePool = CONSTELLATION_NAMES[season];
    const baseIndex = namePool.indexOf(baseName);
    const indexInSeason = baseIndex >= 0 ? baseIndex : 0;

    // 같은 이름의 별자리가 여러 개일 수 있으므로 ID 기반 오프셋
    const idHash = hashString(constellationId);
    const variation = (idHash % 100) / 100; // 0~1

    // theta: 계절 범위 내에서 분포
    const baseTheta =
      seasonStart + (indexInSeason / namePool.length) * seasonRange;
    const thetaVariation = variation * 0.2 - 0.1; // ±0.1 라디안 변동
    const centerTheta = baseTheta + thetaVariation;

    // phi: 적도 근처에 배치 (0.3π ~ 0.7π)
    const basePhi = SPHERICAL_CONFIG.PHI_CENTER;
    const phiVariation = (variation - 0.5) * 0.4 * Math.PI; // ±0.2π
    const centerPhi = clamp(
      basePhi + phiVariation,
      SPHERICAL_CONFIG.PHI_MIN,
      SPHERICAL_CONFIG.PHI_MAX,
    );

    return { centerTheta, centerPhi };
  }

  /**
   * 슬롯 기반 별 위치 계산
   * - 템플릿의 2D 좌표를 구면 좌표로 변환
   */
  private calculateSlotPosition(
    baseName: string,
    slotIndex: number,
    season: number,
    constellationId: string,
  ): { theta: number; phi: number } {
    // 템플릿 가져오기
    const template = CONSTELLATION_TEMPLATES[baseName];
    if (!template) {
      this.logger.warn(
        `Template not found for ${baseName}, using default position`,
      );
      return { theta: 0, phi: Math.PI / 2 };
    }

    // 슬롯 인덱스가 템플릿 범위를 벗어나면 마지막 포인트 사용
    const pointIndex = Math.min(slotIndex, template.points.length - 1);
    const point = template.points[pointIndex];

    // 별자리 중심 좌표
    const { centerTheta, centerPhi } = this.getConstellationCenter(
      baseName,
      season,
      constellationId,
    );

    // 템플릿 포인트 (0~1)를 구면 좌표 오프셋으로 변환
    // x → theta 오프셋, y → phi 오프셋
    const sizeRad = (CONSTELLATION_SIZE_DEG * Math.PI) / 180;
    const thetaOffset = (point[0] - 0.5) * sizeRad;
    const phiOffset = (point[1] - 0.5) * sizeRad;

    // 최종 좌표
    const theta = (centerTheta + thetaOffset + 2 * Math.PI) % (2 * Math.PI);
    const phi = clamp(
      centerPhi + phiOffset,
      SPHERICAL_CONFIG.PHI_MIN,
      SPHERICAL_CONFIG.PHI_MAX,
    );

    return { theta, phi };
  }

  // =============================
  // Private: Model Conversion
  // =============================

  private toConstellationModel(
    constellation: Constellation & { stars: Tombstone[] },
    userId?: string,
  ): ConstellationModel {
    return {
      id: constellation.id,
      name: constellation.name,
      baseName: constellation.baseName,
      totalRespects: constellation.totalRespects,
      stars: constellation.stars.map((t) => this.toStarModel(t, userId)),
    };
  }

  private toStarModel(tombstone: Tombstone, userId?: string): Star {
    return {
      id: tombstone.id,
      title: tombstone.title,
      category: tombstone.category ?? undefined,
      respectCount: tombstone.respectCount,
      isOwner: userId ? tombstone.authorId === userId : undefined,
      ascendedAt: tombstone.ascendedAt ?? new Date(),
      starTheta: tombstone.starTheta ?? 0,
      starPhi: tombstone.starPhi ?? SPHERICAL_CONFIG.PHI_CENTER,
      starSlot: tombstone.starSlot ?? undefined,
      story: tombstone.story,
      ascensionStory: tombstone.ascensionStory ?? undefined,
      anonymousName: tombstone.anonymousName,
      hashtags: tombstone.hashtags,
      imageUrl: tombstone.imageUrl ?? undefined,
      lat: tombstone.latitude ?? undefined,
      lng: tombstone.longitude ?? undefined,
      locationName: tombstone.locationName ?? undefined,
    };
  }
}

// =============================
// Utility Functions
// =============================

/** 값 범위 제한 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** 문자열 해시 (간단한 DJB2) */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

/** 로마 숫자 변환 */
function toRomanNumeral(num: number): string {
  const numerals: [number, string][] = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];

  let result = '';
  let remaining = num;

  for (const [value, symbol] of numerals) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }

  return result;
}
