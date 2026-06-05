import { Injectable, Logger } from '@nestjs/common';
import { Tombstone } from '@prisma/client';
import { PrismaService } from 'nestjs-prisma';

import { Star } from '../constellations/models/star.model';

// =============================
// Constants
// =============================

/** 구면 좌표 설정 - 전체 구 */
const SPHERICAL_CONFIG = {
  THETA_MIN: 0,
  THETA_MAX: 2 * Math.PI,
  PHI_MIN: 0,
  PHI_MAX: Math.PI,
} as const;

/** 별 사이 최소 각도 거리 (라디안) - 약 3도 */
const MIN_STAR_DISTANCE = 0.05;

/** 최대 재시도 횟수 (겹침 방지용) */
const MAX_PLACEMENT_ATTEMPTS = 100;

// =============================
// Service
// =============================

@Injectable()
export class StarsService {
  private readonly logger = new Logger(StarsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 모든 별 조회 (승천한 묘비들)
   */
  async findAll(userId?: string): Promise<Star[]> {
    const tombstones = await this.prisma.tombstone.findMany({
      where: { isAscended: true },
      orderBy: { ascendedAt: 'desc' },
    });

    return tombstones.map((t) => this.toStarModel(t, userId));
  }

  /**
   * 단일 별 조회
   */
  async findOne(id: string, userId?: string): Promise<Star | null> {
    const tombstone = await this.prisma.tombstone.findFirst({
      where: { id, isAscended: true },
    });

    if (!tombstone) return null;
    return this.toStarModel(tombstone, userId);
  }

  /**
   * 별 승천 시 랜덤 위치 계산 및 저장
   * - 기존 별들과 겹치지 않는 위치 찾기
   */
  async assignRandomPosition(
    tombstoneId: string,
  ): Promise<{ starTheta: number; starPhi: number }> {
    // 기존 별들의 위치 가져오기
    const existingStars = await this.prisma.tombstone.findMany({
      where: {
        isAscended: true,
        starTheta: { not: null },
        starPhi: { not: null },
        id: { not: tombstoneId },
      },
      select: { starTheta: true, starPhi: true },
    });

    const existingPositions = existingStars
      .filter((s) => s.starTheta !== null && s.starPhi !== null)
      .map((s) => ({ theta: s.starTheta!, phi: s.starPhi! }));

    // 겹치지 않는 랜덤 위치 찾기
    let theta: number;
    let phi: number;
    let attempts = 0;

    do {
      theta = this.randomInRange(
        SPHERICAL_CONFIG.THETA_MIN,
        SPHERICAL_CONFIG.THETA_MAX,
      );
      phi = this.randomUniformSphericalPhi(
        SPHERICAL_CONFIG.PHI_MIN,
        SPHERICAL_CONFIG.PHI_MAX,
      );
      attempts++;

      if (attempts >= MAX_PLACEMENT_ATTEMPTS) {
        this.logger.warn(
          `Could not find non-overlapping position after ${MAX_PLACEMENT_ATTEMPTS} attempts, using last position`,
        );
        break;
      }
    } while (this.isOverlapping(theta, phi, existingPositions));

    // 위치 저장
    await this.prisma.tombstone.update({
      where: { id: tombstoneId },
      data: { starTheta: theta, starPhi: phi },
    });

    this.logger.log(
      `Assigned star position: θ=${theta.toFixed(3)}, φ=${phi.toFixed(
        3,
      )} (attempts: ${attempts})`,
    );

    return { starTheta: theta, starPhi: phi };
  }

  /**
   * 기존 별들 위치 재배치 (마이그레이션용)
   * - 모든 ascended 별들에게 새로운 랜덤 위치 부여
   */
  async migrateStarPositions(): Promise<number> {
    const tombstones = await this.prisma.tombstone.findMany({
      where: { isAscended: true },
      orderBy: { ascendedAt: 'asc' },
      select: { id: true },
    });

    this.logger.log(`Migrating ${tombstones.length} star positions...`);

    // 기존 위치 모두 초기화
    await this.prisma.tombstone.updateMany({
      where: { isAscended: true },
      data: { starTheta: null, starPhi: null },
    });

    // 하나씩 새 위치 부여
    let count = 0;
    for (const t of tombstones) {
      await this.assignRandomPosition(t.id);
      count++;

      if (count % 50 === 0) {
        this.logger.log(`  Progress: ${count}/${tombstones.length}`);
      }
    }

    this.logger.log(`Migration complete: ${count} stars repositioned`);
    return count;
  }

  // =============================
  // Private: Position Calculation
  // =============================

  /**
   * 범위 내 랜덤 값 생성
   */
  private randomInRange(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  /**
   * 균일한 구면 분포를 위한 phi 값 생성
   *
   * 선형 랜덤 샘플링은 구면에서 균일하지 않음 (적도 근처에 더 많이 몰림)
   * 균일 분포를 위해 cos(phi)를 균일하게 샘플링한 후 acos로 변환
   */
  private randomUniformSphericalPhi(phiMin: number, phiMax: number): number {
    const cosPhiMin = Math.cos(phiMin);
    const cosPhiMax = Math.cos(phiMax);
    // cos(phi)를 [cosPhiMax, cosPhiMin] 범위에서 균일하게 샘플링
    // (phiMin < phiMax이면 cosPhiMin > cosPhiMax)
    const cosPhi = Math.random() * (cosPhiMin - cosPhiMax) + cosPhiMax;
    return Math.acos(cosPhi);
  }

  /**
   * 두 점 사이 구면 거리 계산 (라디안)
   */
  private sphericalDistance(
    theta1: number,
    phi1: number,
    theta2: number,
    phi2: number,
  ): number {
    // 구면 좌표에서 각도 거리
    // cos(d) = sin(φ1)sin(φ2) + cos(φ1)cos(φ2)cos(θ1-θ2)
    const cosDist =
      Math.sin(phi1) * Math.sin(phi2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.cos(theta1 - theta2);
    return Math.acos(Math.min(1, Math.max(-1, cosDist)));
  }

  /**
   * 기존 별들과 겹치는지 확인
   */
  private isOverlapping(
    theta: number,
    phi: number,
    existingPositions: { theta: number; phi: number }[],
  ): boolean {
    for (const pos of existingPositions) {
      const distance = this.sphericalDistance(theta, phi, pos.theta, pos.phi);
      if (distance < MIN_STAR_DISTANCE) {
        return true;
      }
    }
    return false;
  }

  // =============================
  // Private: Model Conversion
  // =============================

  private toStarModel(tombstone: Tombstone, userId?: string): Star {
    return {
      id: tombstone.id,
      title: tombstone.title,
      category: tombstone.category ?? undefined,
      respectCount: tombstone.respectCount,
      isOwner: userId ? tombstone.authorId === userId : undefined,
      ascendedAt: tombstone.ascendedAt ?? new Date(),
      starTheta: tombstone.starTheta ?? 0,
      starPhi: tombstone.starPhi ?? Math.PI / 2,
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
