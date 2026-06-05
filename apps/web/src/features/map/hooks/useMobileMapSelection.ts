'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject
} from 'react';
import type { MapRef } from 'react-map-gl/mapbox';

import type { SelectedLandmark } from '@/features/map/components';
import type { MarkerData } from '@/features/map/hooks/useMarkersInViewport';
import type { PlaceClickData } from '@/features/map/components/mobile/MobilePlacesList';

/**
 * MobileMapLayout 의 drawer 상태 + 선택 사이드이펙트.
 *
 * 책임:
 * - drawerView (`list` ↔ `detail`) 를 selectedId 변화에 맞춰 자동 전환
 * - drawer 펼침/접힘 상태를 추적 (`isDrawerExpanded`, `shouldCollapse/Expand`
 *   드라이브 플래그) — drawer 가 접힐 때만 선택 마커/랜드마크를 중앙으로
 *   다시 flyTo (펼침 시점에는 이미 다른 흐름에서 flyTo 되었음)
 * - 리스트에서 묘비를 선택하면 flyTo + onSelectTombstone
 * - 장소(landmark) 선택 시 기존 묘비 선택을 해제하고 새 landmark + flyTo
 *
 * SRP: drawer 상태와 선택 사이드이펙트만. 검색 / bury 모드 / 레이어 클릭은
 * 각자 별도 hook 에서 다룸.
 */
export interface UseMobileMapSelectionOptions {
  mapRef: RefObject<MapRef | null>;
  markers: MarkerData[];
  selectedId: string | null;
  selectedLandmark: SelectedLandmark | null;
  viewStateZoom: number;
  onSelectTombstone: (id: string | null) => void;
  onSelectLandmark: (landmark: SelectedLandmark | null) => void;
}

export interface UseMobileMapSelectionResult {
  drawerView: 'list' | 'detail';
  isDrawerExpanded: boolean;
  shouldCollapseDrawer: boolean;
  shouldExpandDrawer: boolean;
  setShouldCollapseDrawer: (value: boolean) => void;
  setShouldExpandDrawer: (value: boolean) => void;
  handleDrawerExpandedChange: (expanded: boolean) => void;
  handleSelectFromList: (id: string | null) => void;
  handleSelectPlace: (data: PlaceClickData) => void;
}

export function useMobileMapSelection({
  mapRef,
  markers,
  selectedId,
  selectedLandmark,
  viewStateZoom,
  onSelectTombstone,
  onSelectLandmark
}: UseMobileMapSelectionOptions): UseMobileMapSelectionResult {
  const [drawerView, setDrawerView] = useState<'list' | 'detail'>('list');
  const [shouldCollapseDrawer, setShouldCollapseDrawer] = useState(false);
  const [shouldExpandDrawer, setShouldExpandDrawer] = useState(false);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const prevExpandedRef = useRef(false);

  // 선택된 묘비가 바뀌면 drawer view 전환
  useEffect(() => {
    setDrawerView(selectedId ? 'detail' : 'list');
  }, [selectedId]);

  // 드로어 접힐 때만 지도 조정 (열릴 때는 선택 시점에 이미 flyTo 됨)
  const handleDrawerExpandedChange = useCallback(
    (expanded: boolean) => {
      const wasExpanded = prevExpandedRef.current;
      prevExpandedRef.current = expanded;
      setIsDrawerExpanded(expanded);

      // 드로어가 펼쳐있다가 접힐 때만 중앙으로 이동
      if (wasExpanded && !expanded) {
        const collapsedPadding = { bottom: 70, top: 60, left: 0, right: 0 };

        // 선택된 묘비가 있으면
        if (selectedId) {
          const marker = markers.find((m) => m.id === selectedId);
          if (marker && mapRef.current) {
            setTimeout(() => {
              mapRef.current?.flyTo({
                center: [marker.lng, marker.lat],
                zoom: mapRef.current?.getZoom() ?? 14,
                duration: 400,
                padding: collapsedPadding
              });
            }, 50);
          }
        }
        // 선택된 랜드마크가 있으면 (Places 탭)
        else if (selectedLandmark && mapRef.current) {
          setTimeout(() => {
            mapRef.current?.flyTo({
              center: [selectedLandmark.lng, selectedLandmark.lat],
              zoom: mapRef.current?.getZoom() ?? 14,
              duration: 400,
              padding: collapsedPadding
            });
          }, 50);
        }
      }
    },
    [selectedId, markers, mapRef, selectedLandmark]
  );

  // 리스트에서 묘비 선택 시 flyTo + 선택
  const handleSelectFromList = useCallback(
    (id: string | null) => {
      if (!id) {
        onSelectTombstone(null);
        return;
      }
      const marker = markers.find((m) => m.id === id);
      if (marker && mapRef.current) {
        // 드로어가 85%를 차지하므로 bottom padding을 줘서 마커가 위쪽에 보이게
        const screenHeight = window.innerHeight;
        mapRef.current.flyTo({
          center: [marker.lng, marker.lat],
          zoom: Math.max(viewStateZoom, 15),
          duration: 600,
          padding: { bottom: screenHeight * 0.8, top: 60, left: 0, right: 0 }
        });
      }
      onSelectTombstone(id);
    },
    [markers, mapRef, viewStateZoom, onSelectTombstone]
  );

  // 장소 선택 시 flyTo + landmark 설정
  const handleSelectPlace = useCallback(
    (data: PlaceClickData) => {
      // 기존 선택 모두 해제 후 새 landmark 설정
      onSelectTombstone(null);

      // Landmark 먼저 설정 (패널 표시 조건: !buryMode && selectedLandmark && !selectedId)
      const newLandmark: SelectedLandmark = {
        name: data.name,
        city: data.city || '',
        lat: data.lat,
        lng: data.lng,
        icon: '📍',
        tombstoneCount: data.tombstoneCount,
        totalRespects: data.totalRespects,
        todayBuriedCount: data.todayBuriedCount,
        slug: data.slug,
        googlePlaceId: data.googlePlaceId
      };
      onSelectLandmark(newLandmark);

      // FlyTo (상태 업데이트 후)
      if (mapRef.current) {
        const screenHeight = window.innerHeight;
        mapRef.current.flyTo({
          center: [data.lng, data.lat],
          zoom: Math.max(viewStateZoom, 14),
          duration: 600,
          padding: { bottom: screenHeight * 0.4, top: 60, left: 0, right: 0 }
        });
      }
    },
    [mapRef, viewStateZoom, onSelectLandmark, onSelectTombstone]
  );

  return {
    drawerView,
    isDrawerExpanded,
    shouldCollapseDrawer,
    shouldExpandDrawer,
    setShouldCollapseDrawer,
    setShouldExpandDrawer,
    handleDrawerExpandedChange,
    handleSelectFromList,
    handleSelectPlace
  };
}
