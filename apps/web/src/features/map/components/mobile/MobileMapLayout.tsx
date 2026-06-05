'use client';

/**
 * MobileMapLayout
 *
 * 모바일 전용 Map 페이지 레이아웃
 * - Airbnb/Google Maps 스타일
 * - vaul Drawer로 드래그 제스처 지원
 * - 검색, 리스트, 상세 통합
 */

import { useState, useCallback, useEffect } from 'react';
import { type MapRef } from 'react-map-gl/mapbox';

import { MobileMapDrawer } from './MobileMapDrawer';
import { MobileMapSearchDrawer } from './MobileMapSearchDrawer';
import { MobileMapHeader } from './MobileMapHeader';
import { MobileMapFab } from './MobileMapFab';
import { MobileMapCanvas } from './MobileMapCanvas';
import {
  useMapSearch,
  type HashtagResult
} from '@/features/map/hooks/useMapSearch';
import {
  MapDroppedPinPanel,
  MapLandmarkPanel,
  type SelectedLandmark
} from '@/features/map/components';
import { useBuryPin } from '@/features/map/hooks/useBuryPin';
import { useMobileMapGeoJson } from '@/features/map/hooks/useMobileMapGeoJson';
import { useMobileMapSelection } from '@/features/map/hooks/useMobileMapSelection';
import { useMobileMapLayerHandlers } from '@/features/map/hooks/useMobileMapLayerHandlers';
import { useMobileMapSearchActions } from '@/features/map/hooks/useMobileMapSearchActions';
import type { MarkerData } from '@/features/map/hooks/useMarkersInViewport';
import type { Tombstone } from '@/gql/graphql';
import type { Bounds } from '../MapView';

// ============================================
// 타입 정의
// ============================================

export interface MobileMapLayoutProps {
  // Map 기본 props
  mapRef: React.RefObject<MapRef | null>;
  viewState: {
    latitude: number;
    longitude: number;
    zoom: number;
  };
  onViewStateChange: (viewState: {
    latitude: number;
    longitude: number;
    zoom: number;
  }) => void;

  // 데이터
  markers: MarkerData[];
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  hasNextPage: boolean;
  fetchMore: () => void;

  // 트렌딩
  trendingHashtags: HashtagResult[];

  // 사용자 위치
  userLocation: { lat: number; lng: number } | null;
  onLocateUser: () => void;

  // Bounds
  bounds: Bounds | null;
  onBoundsChange: (bounds: Bounds) => void;

  // 선택/호버
  selectedId: string | null;
  hoveredId: string | null;
  onSelectTombstone: (id: string | null) => void;
  onHoverTombstone: (id: string | null) => void;

  // 필터
  sort: 'hot' | 'new' | 'respect';
  hashtag: string | null;
  onSortChange: (sort: 'hot' | 'new' | 'respect') => void;
  onHashtagChange: (hashtag: string | null) => void;

  // 랜드마크
  selectedLandmark: SelectedLandmark | null;
  onSelectLandmark: (landmark: SelectedLandmark | null) => void;

  // Map 스타일 로드 상태
  isMapStyleLoaded: boolean;
  chipImagesLoaded: boolean;
  onMapStyleLoaded: () => void;
  onChipImagesLoaded: () => void;
}

// ============================================
// 상수
// ============================================

// ============================================
// 컴포넌트
// ============================================

export function MobileMapLayout({
  mapRef,
  viewState,
  onViewStateChange,
  markers,
  tombstones,
  totalCount,
  fetching,
  fetchingMore,
  hasNextPage,
  fetchMore,
  trendingHashtags,
  userLocation,
  onLocateUser,
  bounds,
  onBoundsChange: _onBoundsChange,
  selectedId,
  hoveredId,
  onSelectTombstone,
  onHoverTombstone,
  sort,
  hashtag,
  onSortChange,
  onHashtagChange,
  selectedLandmark,
  onSelectLandmark,
  isMapStyleLoaded,
  chipImagesLoaded,
  onMapStyleLoaded,
  onChipImagesLoaded
}: MobileMapLayoutProps) {
  // ============================================
  // 로컬 상태
  // ============================================
  const [buryMode, setBuryMode] = useState(false);
  const [mainTab, setMainTab] = useState<'graves' | 'places'>('graves');
  const [searchOpen, setSearchOpen] = useState(false);

  // drawer 상태 + 선택 사이드이펙트 (drawerView · isDrawerExpanded ·
  // shouldCollapse/Expand · 리스트/장소 선택 핸들러)
  const {
    drawerView,
    isDrawerExpanded,
    shouldCollapseDrawer,
    shouldExpandDrawer,
    setShouldCollapseDrawer,
    setShouldExpandDrawer,
    handleDrawerExpandedChange,
    handleSelectFromList,
    handleSelectPlace
  } = useMobileMapSelection({
    mapRef,
    markers,
    selectedId,
    selectedLandmark,
    viewStateZoom: viewState.zoom,
    onSelectTombstone,
    onSelectLandmark
  });

  // 검색
  const {
    searchQuery,
    searchResults,
    hashtagResults,
    isSearching,
    handleSearch,
    handleSearchResultClick,
    handleHashtagClick: handleSearchHashtagClick
  } = useMapSearch({
    debounceMs: 300,
    popularHashtags: trendingHashtags,
    mapCenter: { lat: viewState.latitude, lng: viewState.longitude }
  });

  // Bury Pin
  const {
    droppedPin,
    isNavigating: isBuryNavigating,
    handleMapClick: handleBuryMapClick,
    handleSelectPoi,
    handleSelectAreaOnly,
    handleBuryHereClick,
    clearPin
  } = useBuryPin({
    currentZoom: viewState.zoom,
    hasSelectedTombstone: !!selectedId
  });

  // ============================================
  // GeoJSON (cluster Source 깜빡임 방지를 위해 hook 으로 격리)
  // ============================================
  const { markersGeoJson, selectedMarkerGeoJson, hoveredMarkerGeoJson } =
    useMobileMapGeoJson({ markers, selectedId, hoveredId });

  // ============================================
  // Effects
  // ============================================

  // Bury 모드 해제 시 핀 클리어
  useEffect(() => {
    if (!buryMode) {
      clearPin();
    } else {
      onSelectTombstone(null);
      onSelectLandmark(null);
    }
  }, [buryMode, clearPin, onSelectTombstone, onSelectLandmark]);

  // ============================================
  // 핸들러
  // ============================================

  // 지도 레이어 클릭/호버 (bury · 빈영역 · 클러스터 · POI · 마커)
  const requestCollapseDrawer = useCallback(
    () => setShouldCollapseDrawer(true),
    [setShouldCollapseDrawer]
  );
  const {
    handleLayerClick,
    handleLayerMouseEnter,
    handleLayerMouseLeave,
    interactiveLayerIds
  } = useMobileMapLayerHandlers({
    mapRef,
    markers,
    selectedId,
    buryMode,
    viewStateZoom: viewState.zoom,
    onBuryMapClick: handleBuryMapClick,
    onSelectTombstone,
    onSelectLandmark,
    onHoverTombstone,
    onRequestCollapseDrawer: requestCollapseDrawer
  });

  // 검색 결과/해시태그 클릭 사이드이펙트 (선택해제 · drawer · tab · search 시트)
  const requestExpandDrawer = useCallback(
    () => setShouldExpandDrawer(true),
    [setShouldExpandDrawer]
  );
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const switchToGravesTab = useCallback(() => setMainTab('graves'), []);
  const { onSearchResultClick, onHashtagClick } = useMobileMapSearchActions({
    mapRef,
    resolveSearchResult: handleSearchResultClick,
    applyHashtagSearch: handleSearchHashtagClick,
    onSelectTombstone,
    onSelectLandmark,
    onHashtagChange,
    onCloseSearch: closeSearch,
    onSwitchToGravesTab: switchToGravesTab,
    onRequestCollapseDrawer: requestCollapseDrawer,
    onRequestExpandDrawer: requestExpandDrawer
  });

  // Map ready
  const mapInstance = mapRef.current?.getMap?.();
  const isMapReady = isMapStyleLoaded && !!mapInstance;

  return (
    <div className='relative flex h-screen flex-col bg-[#0a1525] supports-[height:100dvh]:h-dvh'>
      {/* 지도 본체 (Map + 마커/클러스터 Source + landmark/bury/user 마커) */}
      <MobileMapCanvas
        mapRef={mapRef}
        viewState={viewState}
        onViewStateChange={onViewStateChange}
        isMapReady={isMapReady}
        chipImagesLoaded={chipImagesLoaded}
        markersGeoJson={markersGeoJson}
        selectedMarkerGeoJson={selectedMarkerGeoJson}
        hoveredMarkerGeoJson={hoveredMarkerGeoJson}
        userLocation={userLocation}
        selectedLandmark={selectedLandmark}
        onClearLandmark={() => onSelectLandmark(null)}
        buryMode={buryMode}
        droppedPin={droppedPin}
        onLayerClick={handleLayerClick}
        onLayerMouseEnter={handleLayerMouseEnter}
        onLayerMouseLeave={handleLayerMouseLeave}
        interactiveLayerIds={interactiveLayerIds}
        onMapStyleLoaded={onMapStyleLoaded}
        onChipImagesLoaded={onChipImagesLoaded}
      />

      {/* Bury Mode 패널 */}
      {buryMode && (
        <MapDroppedPinPanel
          droppedPin={droppedPin}
          onClose={() => {
            clearPin();
            setBuryMode(false);
          }}
          onSelectPoi={handleSelectPoi}
          onSelectAreaOnly={handleSelectAreaOnly}
          onBuryHere={handleBuryHereClick}
          isBuryNavigating={isBuryNavigating}
        />
      )}

      {/* 랜드마크 패널 (POI 클릭 시 Bury Here 버튼) */}
      {!buryMode && selectedLandmark && !selectedId && (
        <MapLandmarkPanel
          selectedLandmark={selectedLandmark}
          onClose={() => onSelectLandmark(null)}
        />
      )}

      {/* 헤더 (뒤로가기 + 검색바 + 해시태그 클리어 + Bury) */}
      <MobileMapHeader
        hashtag={hashtag}
        onOpenSearch={() => setSearchOpen(true)}
        onClearHashtag={() => onHashtagChange(null)}
      />

      {/* 검색 드로어 */}
      <MobileMapSearchDrawer
        open={searchOpen}
        onOpenChange={setSearchOpen}
        searchQuery={searchQuery}
        searchResults={searchResults}
        hashtagResults={hashtagResults}
        isSearching={isSearching}
        trendingHashtags={trendingHashtags}
        onSearchChange={handleSearch}
        onSearchResultClick={onSearchResultClick}
        onHashtagClick={onHashtagClick}
      />

      {/* FAB 메뉴 (우측 하단) - 드로어 접혀있고, Bury Here 모달/검색 없을 때만 */}
      <MobileMapFab
        visible={!isDrawerExpanded && !selectedLandmark && !searchOpen}
        buryMode={buryMode}
        onToggleBuryMode={() => setBuryMode((prev) => !prev)}
        onLocateUser={onLocateUser}
        onResetBearing={() =>
          mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 500 })
        }
      />

      {/* 메인 Drawer - 검색 드로어 열리면 숨김 */}
      {!searchOpen && (
        <MobileMapDrawer
          view={drawerView}
          mainTab={mainTab}
          selectedId={selectedId}
          tombstones={tombstones}
          totalCount={totalCount}
          fetching={fetching}
          fetchingMore={fetchingMore}
          hasNextPage={hasNextPage}
          fetchMore={fetchMore}
          sort={sort}
          hashtag={hashtag}
          onSortChange={onSortChange}
          onHashtagChange={onHashtagChange}
          bounds={bounds}
          userLocation={userLocation}
          onTabChange={setMainTab}
          onSelectTombstone={handleSelectFromList}
          onSelectPlace={handleSelectPlace}
          onClose={() => onSelectTombstone(null)}
          shouldCollapse={shouldCollapseDrawer}
          onCollapseHandled={() => setShouldCollapseDrawer(false)}
          shouldExpand={shouldExpandDrawer}
          onExpandHandled={() => setShouldExpandDrawer(false)}
          onExpandedChange={handleDrawerExpandedChange}
        />
      )}
    </div>
  );
}
