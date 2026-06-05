/**
 * Hot Score Utility
 *
 * 공통 HOT 점수 계산 알고리즘
 * Tombstones, Places, Hashtags 등에서 공통 사용
 */

// ============================================
// Types
// ============================================

export interface HotScoreConfig {
  /** Respect 가중치 (기본: 3) */
  respectWeight: number;
  /** Comment 가중치 (기본: 2) */
  commentWeight: number;
  /** Burial 가중치 - Places용 (기본: 3) */
  burialWeight: number;
  /** 시간 감쇠 기본값 (기본: 2) - 0 나누기 방지 */
  decayBase: number;
  /** 시간 감쇠 지수 (기본: 2 = 제곱) */
  decayPower: number;
}

export interface HotScoreInput {
  /** 최근 1시간 내 Respect 수 */
  recentRespects: number;
  /** 최근 1시간 내 Comment 수 */
  recentComments?: number;
  /** 최근 1시간 내 Burial 수 - Places용 */
  recentBurials?: number;
  /** 생성 후 경과 시간 (시간 단위) */
  hoursSinceCreated: number;
  /** 총 Respect 수 - fallback용 */
  totalRespects?: number;
}

export interface VelocityInput {
  /** 최근 1시간 수치 */
  recentCount: number;
  /** 이전 6시간 평균 수치 */
  previousAverage: number;
}

// ============================================
// Default Config
// ============================================

export const DEFAULT_HOT_CONFIG: HotScoreConfig = {
  respectWeight: 3,
  commentWeight: 2,
  burialWeight: 3,
  decayBase: 2,
  decayPower: 2,
};

// ============================================
// Core Functions
// ============================================

/**
 * HOT 점수 계산 (Time Decay 방식)
 *
 * 공식:
 * score = (recentRespects × respectWeight + recentComments × commentWeight)
 *         ────────────────────────────────────────────────────────────────
 *                        (hoursSinceCreated + decayBase)^decayPower
 *
 *         + (totalRespects / 1000)  ← fallback 보정
 *
 * @example
 * // 30분 전에 만들어진 글, 최근 1시간에 10 respects, 5 comments
 * calculateHotScore({
 *   recentRespects: 10,
 *   recentComments: 5,
 *   hoursSinceCreated: 0.5,
 *   totalRespects: 100
 * })
 * // → (10×3 + 5×2) / (0.5+2)² + 100/1000
 * // → 40 / 6.25 + 0.1 = 6.5
 */
export function calculateHotScore(
  input: HotScoreInput,
  config: HotScoreConfig = DEFAULT_HOT_CONFIG,
): number {
  const {
    recentRespects,
    recentComments = 0,
    hoursSinceCreated,
    totalRespects = 0,
  } = input;

  const { respectWeight, commentWeight, decayBase, decayPower } = config;

  // 활동 점수
  const activityScore =
    recentRespects * respectWeight + recentComments * commentWeight;

  // 시간 감쇠
  const decay = Math.pow(hoursSinceCreated + decayBase, decayPower);

  // 기본 점수 + fallback 보정
  const baseScore = activityScore / decay;
  const fallbackBonus = totalRespects / 1000;

  return baseScore + fallbackBonus;
}

/**
 * Places용 HOT 점수 계산 (Volume + Velocity 방식)
 *
 * 공식:
 * hotScore = (volumeScore × volumeWeight) + (velocityScore × velocityWeight)
 *
 * volumeScore = log10(totalRespects + 1) × 10
 * velocityScore = (recentBurials × 3 + recentRespects × 1) × freshness
 *
 * @param totalRespects 총 Respect 수
 * @param recentBurials 최근 24시간 Burial 수
 * @param recentRespects 최근 24시간 Respect 수
 * @param freshness 신선도 (0~1, 최근 활동일수록 1에 가까움)
 * @param volumeWeight 볼륨 가중치 (기본: 0.4)
 * @param velocityWeight 속도 가중치 (기본: 0.6)
 */
export function calculatePlaceHotScore(
  totalRespects: number,
  recentBurials: number,
  recentRespects: number,
  freshness = 1,
  volumeWeight = 0.4,
  velocityWeight = 0.6,
): number {
  // Volume: 누적 인기도 (로그 스케일)
  const volumeScore = Math.log10(totalRespects + 1) * 10;

  // Velocity: 최근 활동량
  const velocityScore = (recentBurials * 3 + recentRespects * 1) * freshness;

  return volumeScore * volumeWeight + velocityScore * velocityWeight;
}

/**
 * Rising (급상승) 점수 계산
 *
 * 공식:
 * velocity = recentCount / max(previousAverage, 0.1)
 *
 * @example
 * // 최근 1시간 20개, 이전 6시간 평균 5개
 * calculateVelocity({ recentCount: 20, previousAverage: 5 })
 * // → 20 / 5 = 4.0 (4배 급상승)
 */
export function calculateVelocity(input: VelocityInput): number {
  const { recentCount, previousAverage } = input;

  // 0 나누기 방지 (최소 0.1)
  const safePrevious = Math.max(previousAverage, 0.1);

  return recentCount / safePrevious;
}

/**
 * 시간을 시간 단위로 변환
 *
 * @param date 기준 시간
 * @param now 현재 시간 (기본: new Date())
 * @returns 경과 시간 (시간 단위)
 */
export function getHoursSince(date: Date, now: Date = new Date()): number {
  const diffMs = now.getTime() - date.getTime();
  return diffMs / (1000 * 60 * 60);
}

/**
 * N시간 전 Date 객체 반환
 */
export function getHoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}
