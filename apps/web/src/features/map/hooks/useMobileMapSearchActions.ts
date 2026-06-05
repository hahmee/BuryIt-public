'use client';

import { useCallback, type RefObject } from 'react';
import type { MapRef } from 'react-map-gl/mapbox';

import type { SelectedLandmark } from '@/features/map/components';
import type { PlacePrediction } from '@/features/map/hooks/useMapSearch';

/**
 * MobileMapLayout 의 검색 결과/해시태그 클릭 사이드이펙트.
 *
 * - 검색 결과 클릭 → 묘비 선택 해제 + drawer 접기 요청 + landmark 설정 +
 *   100ms 딜레이 후 flyTo (drawer 접힘 애니메이션 후 중앙 정렬)
 * - 해시태그 클릭 → useMapSearch 의 내부 상태 + 외부 hashtag 필터 동시 갱신 +
 *   Graves 탭으로 전환 + 검색 시트 닫기 + drawer 펼치기 요청
 *
 * SRP: 검색 UI 와 묘비 선택/필터 상태 간의 사이드이펙트 어댑터만 담는다.
 */
export interface ResolvedSearchLocation {
  lat: number;
  lng: number;
  name: string;
  googlePlaceId: string;
}

export interface UseMobileMapSearchActionsOptions {
  mapRef: RefObject<MapRef | null>;
  resolveSearchResult: (
    result: PlacePrediction
  ) => Promise<ResolvedSearchLocation | null>;
  applyHashtagSearch: (tag: string) => void;
  onSelectTombstone: (id: string | null) => void;
  onSelectLandmark: (landmark: SelectedLandmark | null) => void;
  onHashtagChange: (hashtag: string | null) => void;
  onCloseSearch: () => void;
  onSwitchToGravesTab: () => void;
  onRequestCollapseDrawer: () => void;
  onRequestExpandDrawer: () => void;
}

export interface UseMobileMapSearchActionsResult {
  onSearchResultClick: (result: PlacePrediction) => Promise<void>;
  onHashtagClick: (tag: string) => void;
}

export function useMobileMapSearchActions({
  mapRef,
  resolveSearchResult,
  applyHashtagSearch,
  onSelectTombstone,
  onSelectLandmark,
  onHashtagChange,
  onCloseSearch,
  onSwitchToGravesTab,
  onRequestCollapseDrawer,
  onRequestExpandDrawer
}: UseMobileMapSearchActionsOptions): UseMobileMapSearchActionsResult {
  const onSearchResultClick = useCallback(
    async (result: PlacePrediction) => {
      const location = await resolveSearchResult(result);
      if (!location || !mapRef.current) return;

      // 선택 해제하고 드로어 접기
      onSelectTombstone(null);
      onRequestCollapseDrawer();

      onSelectLandmark({
        name: location.name,
        city: '',
        lat: location.lat,
        lng: location.lng,
        icon: '📍'
      });

      // 드로어가 접힌 후 맵 중앙에 표시
      setTimeout(() => {
        mapRef.current?.flyTo({
          center: [location.lng, location.lat],
          zoom: 14,
          duration: 1000,
          padding: { bottom: 70, top: 60, left: 0, right: 0 }
        });
      }, 100);
    },
    [
      resolveSearchResult,
      mapRef,
      onSelectTombstone,
      onSelectLandmark,
      onRequestCollapseDrawer
    ]
  );

  const onHashtagClick = useCallback(
    (tag: string) => {
      applyHashtagSearch(tag);
      onHashtagChange(tag);
      // 선택 해제 + 검색 닫고 Graves 탭으로 전환 후 드로어 펼치기
      onSelectTombstone(null);
      onSelectLandmark(null);
      onCloseSearch();
      onSwitchToGravesTab();
      onRequestExpandDrawer();
    },
    [
      applyHashtagSearch,
      onHashtagChange,
      onSelectTombstone,
      onSelectLandmark,
      onCloseSearch,
      onSwitchToGravesTab,
      onRequestExpandDrawer
    ]
  );

  return { onSearchResultClick, onHashtagClick };
}
