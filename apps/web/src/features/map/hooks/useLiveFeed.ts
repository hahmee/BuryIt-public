'use client';

/**
 * useLiveFeed Hook
 *
 * WebSocket을 통한 실시간 묘비 피드 관리
 * - GraphQL Subscription으로 새 묘비 수신
 * - 라이브 피드 목록 관리
 * - 지도 마커 추가 자동화
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSubscription } from 'urql';
import type { Tombstone } from '@/gql/graphql';
import type { BurialStyleId } from '@/features/burial/types/burial-styles';

// TombstoneCreatedSubscription 타입 (codegen 미생성 - 수동 정의)
type TombstoneCreatedSubscription = {
  tombstoneCreated: Tombstone;
};
import { TOMBSTONE_CREATED_SUBSCRIPTION } from '@/features/feed/api/queries';
import type { LiveBurial } from '../types';

// ============================================
// 타입 정의
// ============================================

// LiveBurial은 types.ts에서 import됨 (중복 정의 제거)

export interface LiveTombstone {
  id: string;
  title: string;
  respectCount: number;
  isAscended: boolean;
  burialStyle: BurialStyleId;
  location: {
    lat: number;
    lng: number;
  };
}

export interface UseLiveFeedOptions {
  /** 라이브 피드 최대 개수 (기본: 10) */
  maxFeedItems?: number;
  /** 라이브 피드 활성화 여부 */
  enabled?: boolean;
}

export interface UseLiveFeedResult {
  /** 라이브 피드 목록 (최신순) */
  liveFeed: LiveBurial[];
  /** 지도에 추가할 라이브 묘비 목록 */
  liveTombstones: LiveTombstone[];
  /** 새로 추가된 마커 ID 세트 (애니메이션용) */
  newlyAddedMarkerIds: Set<string>;
  /** 마지막으로 추가된 묘비 (알림/애니메이션용) */
  latestBurial: LiveBurial | null;
  /** 구독 에러 */
  error: Error | null;
  /** 구독 활성 상태 */
  isConnected: boolean;
  /** 특정 마커 ID를 새 마커 세트에서 제거 (애니메이션 완료 후 호출) */
  clearNewMarker: (id: string) => void;
  /** 전체 라이브 피드 초기화 */
  clearFeed: () => void;
}

// ============================================
// 유틸리티 함수
// ============================================

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

// ============================================
// 훅 구현
// ============================================

export function useLiveFeed({
  maxFeedItems = 10,
  enabled = true
}: UseLiveFeedOptions = {}): UseLiveFeedResult {
  // 라이브 피드 상태
  const [liveFeed, setLiveFeed] = useState<LiveBurial[]>([]);
  const [liveTombstones, setLiveTombstones] = useState<LiveTombstone[]>([]);
  const [newlyAddedMarkerIds, setNewlyAddedMarkerIds] = useState<Set<string>>(
    new Set()
  );
  const [latestBurial, setLatestBurial] = useState<LiveBurial | null>(null);

  // 생성 시간 추적 (timeAgo 업데이트용)
  const createdTimesRef = useRef<Map<string, Date>>(new Map());
  // setTimeout cleanup 추적 (메모리 누수 방지)
  const timeoutsRef = useRef<Set<NodeJS.Timeout>>(new Set());

  // 컴포넌트 unmount 시 모든 타이머 정리
  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach((t) => clearTimeout(t));
      timeouts.clear();
    };
  }, []);

  // GraphQL Subscription
  const [subscriptionResult] = useSubscription<TombstoneCreatedSubscription>({
    query: TOMBSTONE_CREATED_SUBSCRIPTION,
    pause: !enabled
  });

  // 새 묘비가 생성되면 처리
  useEffect(() => {
    if (!subscriptionResult.data?.tombstoneCreated) return;

    const newTombstone = subscriptionResult.data.tombstoneCreated;
    const now = new Date();

    // LiveBurial 객체 생성
    const newBurial: LiveBurial = {
      id: newTombstone.id,
      title: newTombstone.title,
      city: newTombstone.location?.city || 'Unknown',
      country: newTombstone.location?.country || 'World',
      timeAgo: 'Just now',
      coordinates: {
        lat: newTombstone.location?.lat || 0,
        lng: newTombstone.location?.lng || 0
      },
      burialStyle: (newTombstone.burialStyle as BurialStyleId) || 'tombstone'
    };

    // 생성 시간 저장
    createdTimesRef.current.set(newTombstone.id, now);

    // 라이브 피드에 추가 (최대 개수 제한)
    setLiveFeed((prev) => [newBurial, ...prev].slice(0, maxFeedItems));

    // 최신 묘비 설정
    setLatestBurial(newBurial);

    // 지도 마커용 데이터 추가
    if (newTombstone.location?.lat && newTombstone.location?.lng) {
      const tombstoneForMap: LiveTombstone = {
        id: newTombstone.id,
        title: newTombstone.title,
        respectCount: 0,
        isAscended: false,
        burialStyle: (newTombstone.burialStyle as BurialStyleId) || 'tombstone',
        location: {
          lat: newTombstone.location.lat,
          lng: newTombstone.location.lng
        }
      };
      setLiveTombstones((prev) => [tombstoneForMap, ...prev]);

      // 새 마커 ID 추가 (애니메이션용)
      setNewlyAddedMarkerIds((prev) => new Set(prev).add(newTombstone.id));

      // 3초 후 자동으로 새 마커 ID 제거 (cleanup 추적)
      const markerTimeout = setTimeout(() => {
        setNewlyAddedMarkerIds((prev) => {
          const next = new Set(prev);
          next.delete(newTombstone.id);
          return next;
        });
        timeoutsRef.current.delete(markerTimeout);
      }, 3000);
      timeoutsRef.current.add(markerTimeout);
    }

    // 3초 후 최신 묘비 클리어 (cleanup 추적)
    const latestTimeout = setTimeout(() => {
      setLatestBurial(null);
      timeoutsRef.current.delete(latestTimeout);
    }, 3000);
    timeoutsRef.current.add(latestTimeout);
  }, [subscriptionResult.data, maxFeedItems]);

  // timeAgo 주기적 업데이트 (1분마다)
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveFeed((prev) =>
        prev.map((item) => {
          const createdAt = createdTimesRef.current.get(item.id);
          if (createdAt) {
            return { ...item, timeAgo: getTimeAgo(createdAt) };
          }
          return item;
        })
      );
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // 에러 처리
  const error = useMemo(() => {
    if (subscriptionResult.error) {
      console.error(
        '[useLiveFeed] Subscription error:',
        subscriptionResult.error
      );
      return subscriptionResult.error;
    }
    return null;
  }, [subscriptionResult.error]);

  // 연결 상태
  const isConnected = !subscriptionResult.error && !subscriptionResult.stale;

  // 액션: 특정 마커 ID 제거
  const clearNewMarker = useCallback((id: string) => {
    setNewlyAddedMarkerIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  // 액션: 전체 피드 초기화
  const clearFeed = useCallback(() => {
    setLiveFeed([]);
    setLiveTombstones([]);
    setNewlyAddedMarkerIds(new Set());
    setLatestBurial(null);
    createdTimesRef.current.clear();
  }, []);

  return {
    liveFeed,
    liveTombstones,
    newlyAddedMarkerIds,
    latestBurial,
    error,
    isConnected,
    clearNewMarker,
    clearFeed
  };
}
