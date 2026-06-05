'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  LocateFixed,
  Navigation2,
  PanelLeftClose,
  PanelLeftOpen,
  Shovel,
  Compass
} from 'lucide-react';
import type { MapRef } from 'react-map-gl/mapbox';
import { FloatingDetailPanel } from './FloatingDetailPanel';
import {
  MapDroppedPinPanel,
  MapLandmarkPanel,
  MapControlButton,
  type SelectedLandmark
} from '@/features/map/components';
import { MobileMapLayout } from './mobile';
import {
  MapDesktopHeader,
  MapDesktopSidebar,
  MapCanvas,
  type SortType,
  type MainTabType
} from './desktop';
import { useBuryPin } from '@/features/map/hooks/useBuryPin';
import { useLocationStore } from '@/stores';
import { type MarkerData } from '@/features/map/hooks/useMarkersInViewport';
import { useMapFeed } from '@/features/map/hooks/useMapFeed';
import { useMapMarkerSelection } from '@/features/map/hooks/useMapMarkerSelection';
import { useMapSearch } from '@/features/map/hooks/useMapSearch';
import { useClient } from '@urql/next';
import { PLACE_STATS_BY_GOOGLE_ID_QUERY } from '@/features/place/api/queries';
import { getPlaceIcon } from '@/features/map/hooks/usePlacesInViewport';
import { useMapTrendingHashtags } from '@/features/map/hooks/useMapTrendingHashtags';
import { useTombstoneDetailWithComments } from '@/features/map/hooks/useTombstoneDetailWithComments';
import { type PlaceClickData } from './PlacesTab';
import { TombstoneDetailPanel } from './TombstoneDetailPanel';
import { PlaceDetailPanel } from './PlaceDetailPanel';
import { useMapViewState } from '@/features/map/hooks/useMapViewState';
import {
  useMapLayerHandlers,
  type LandmarkSelection
} from '@/features/map/hooks/useMapLayerHandlers';

// ============================================
// 상태 타입 (Bounds 는 useMapViewState 훅에서 re-export — 외부 컴포넌트 호환)
// ============================================

export type { Bounds } from '@/features/map/hooks/useMapViewState';

export type SortOption = 'hot' | 'new' | 'respect';
import type { Tombstone } from '@/gql/graphql';
import {
  REGIONS,
  REGION_VIEWPORTS,
  type RegionType
} from '@/features/map/constants/mapConstants';

// ============================================
// 타입 정의 (SortType, MainTabType은 desktop/에서 import)
// ============================================

// ============================================
// MapView Props (SSR 초기 데이터)
// ============================================

// MarkerData는 useMarkersInViewport에서 import
export type { MarkerData };

export interface MapViewProps {
  initialLat?: number;
  initialLng?: number;
  initialZoom?: number;
  initialHashtag?: string | null;
  initialCategory?: string | null;
  focusTombstoneId?: string | null;
  // SSR Prefetch Data
  initialMarkers?: MarkerData[];
  initialTrendingHashtags?: Array<{ tag: string; count: number }>;
  initialTombstones?: Tombstone[];
  initialTotalCount?: number;
}

// ============================================
// 상수 (MapCanvas에서 MAPBOX_TOKEN, MAP_STYLE 관리)
// ============================================

// ============================================
// 메인 컴포넌트
// ============================================

export function MapView({
  initialLat = 20,
  initialLng = 0,
  initialZoom = 1.5,
  initialHashtag = null,
  initialCategory = null,
  focusTombstoneId = null,
  initialMarkers = [],
  initialTrendingHashtags = [],
  initialTombstones = [],
  initialTotalCount = 0
}: MapViewProps) {
  // ============================================
  // URQL Client (수동 쿼리용)
  // ============================================
  const urqlClient = useClient();

  // ============================================
  // Map refs / style-loaded flag — useMapViewState 호출 전 선언
  // ============================================
  const mapRef = useRef<MapRef>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isMapStyleLoaded, setIsMapStyleLoaded] = useState(false);

  // ============================================
  // Map viewport 단일 소스 (useMapViewState)
  // - viewState · bounds · isUserInteracting
  // - 인터랙션 ref (isAutoRotating / hasUserInteracted / isProgrammaticMove / skipBoundsUpdate)
  // - drag·zoom·move 핸들러
  // - Globe 자동 회전 + idle bounds 업데이트
  // ============================================
  const hasCustomInitialView =
    initialLat !== 20 || initialLng !== 0 || initialZoom !== 1.5;
  const {
    viewState,
    setViewState,
    bounds,
    setBounds,
    setIsUserInteracting,
    isAutoRotatingRef,
    hasUserInteractedRef: hasUserInteracted,
    isProgrammaticMoveRef: isProgrammaticMove,
    skipBoundsUpdateRef: skipBoundsUpdate,
    handleMove: handleMapMove,
    handleMoveStart: handleMapMoveStart,
    handleMoveEnd: handleMapMoveEnd,
    handleDragStart: handleMapDragStart,
    handleDragEnd: handleMapDragEnd,
    handleZoomStart: handleMapZoomStart,
    handleZoomEnd: handleMapZoomEnd
  } = useMapViewState({
    initialLat,
    initialLng,
    initialZoom,
    mapRef,
    containerRef: mapContainerRef,
    isMapStyleLoaded,
    initiallyInteracted: !!focusTombstoneId || hasCustomInitialView,
    onUserMoveEnd: () => setSearchedPlaceName(null)
  });

  // ============================================
  // Sidebar UI (feed 데이터/필터/탭은 useMapFeed 가 단일 소스)
  // ============================================
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // ============================================
  // Feed (filters · tombstones API · infinite scroll · sort/tab state)
  // ============================================
  const {
    sort,
    category,
    hashtag,
    filters,
    mainTab,
    setMainTab,
    tombstones: apiTombstones,
    totalCount,
    fetching,
    fetchingMore,
    hasNextPage,
    fetchMore,
    loadMoreRef,
    setSort,
    setHashtag,
    handleSortChange
  } = useMapFeed({
    bounds,
    initialHashtag,
    initialCategory,
    initialTombstones,
    initialTotalCount
  });

  // ============================================
  // Local UI State (not persisted in store)
  // ============================================
  // 1024px = lg breakpoint (Tailwind)
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  // StarMap feature removed - always in map mode
  const viewMode = 'map' as const;
  const [buryMode, setBuryMode] = useState(false);
  // Region은 이동용 바로가기일 뿐, 상태 유지 안 함 (항상 Globe)
  const _currentRegion: RegionType = 'globe';
  const [showRegionSelector, setShowRegionSelector] = useState(false);
  const [_selectedTime, _setSelectedTime] = useState<
    'all' | 'week' | 'month' | 'year'
  >('all');
  const [mobileSheetState, setMobileSheetState] = useState<
    'collapsed' | 'half' | 'full'
  >('collapsed');
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
    country?: string;
  } | null>(null);
  const [chipImagesLoaded, setChipImagesLoaded] = useState(false); // 칩 이미지 로드 상태
  const [_searchedPlaceName, setSearchedPlaceName] = useState<string | null>(
    null
  );
  const [selectedLandmark, setSelectedLandmark] =
    useState<SelectedLandmark | null>(null);
  // Places 탭에서 선택된 장소 (Detail Panel용)
  const [selectedPlace, setSelectedPlace] = useState<{
    slug: string;
    name: string;
    icon: string;
  } | null>(null);
  // 뒤로가기 컨텍스트 - 장소에서 글을 선택했을 때 이전 장소 기억
  const [previousPlace, setPreviousPlace] = useState<{
    slug: string;
    name: string;
    icon: string;
  } | null>(null);

  // Marker selection — markers 페칭 + selectedId/hoveredId + selectedTombstone derive + flyTo
  // SSR initialMarkers 는 bounds 가 없을 때 사용. Place 컨텍스트 동기화는 콜백으로 위임.
  const handleTombstoneSelectSideEffect = useCallback(
    (id: string | null) => {
      if (id) {
        if (selectedPlace) {
          setPreviousPlace(selectedPlace);
        }
        setSelectedPlace(null);
      } else {
        setPreviousPlace(null);
      }
    },
    [selectedPlace]
  );
  const {
    markers,
    selectedId,
    hoveredId,
    selectedTombstone: _selectedTombstone,
    selectTombstone,
    hoverTombstone,
    handleTombstoneSelect,
    handleTombstoneHover
  } = useMapMarkerSelection({
    bounds,
    hashtag,
    initialMarkers,
    apiTombstones,
    mapRef,
    isProgrammaticMove,
    skipBoundsUpdate,
    hasUserInteracted,
    initialSelectedId: focusTombstoneId,
    onSelectSideEffect: handleTombstoneSelectSideEffect
  });
  // ============================================
  // URL 파라미터 초기화
  // ============================================
  // Note: URL parameters are now handled by page.tsx (SSR)
  // and passed as props (initialLat, initialLng, etc.)
  // ============================================

  // Trending Hashtags (SSR 데이터 우선)
  const trendingHashtags = useMapTrendingHashtags({
    initial: initialTrendingHashtags
  });

  // Detail View (selectedId가 있을 때만 요청)
  const { data: detailData, fetching: detailFetching } =
    useTombstoneDetailWithComments(selectedId);

  // Search functionality
  const {
    searchQuery,
    searchResults,
    hashtagResults,
    isSearching,
    showSearchResults,
    handleSearch,
    handleSearchResultClick,
    handleHashtagClick: handleSearchHashtagClick,
    setShowSearchResults
  } = useMapSearch({
    debounceMs: 300,
    popularHashtags: trendingHashtags,
    mapCenter: { lat: viewState.latitude, lng: viewState.longitude }
  });

  // Bury Pin functionality (for Bury mode)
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
  // Derived state
  // ============================================
  const activeSort = sort as SortType;
  const _selectedCategory = category;
  const sidebarCollapsed = !sidebarOpen;

  // ============================================
  // Effects
  // ============================================

  // StarMap mode removed - always map mode, no need to sync starMode

  // (인터랙션 추적용 ref / hasCustomInitialView 는 useMapViewState 호출 부근에서 단일 소스로 관리)

  // Location Store (캐시된 위치 사용)
  const {
    userLocation: storedLocation,
    fetchLocation,
    isLoading: isLocationLoading
  } = useLocationStore();

  // 초기 flyTo 완료 여부
  const hasInitialFlyTo = useRef(false);

  // Store의 위치를 로컬 state에 동기화
  useEffect(() => {
    if (storedLocation) {
      setUserLocation({ lat: storedLocation.lat, lng: storedLocation.lng });
    }
  }, [storedLocation]);

  // 위치 가져오기 (store에서 캐시 확인)
  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  // 맵이 준비되고 위치가 있으면 초기 flyTo 실행
  useEffect(() => {
    // 이미 flyTo 했거나, 사용자가 상호작용했으면 스킵
    if (hasInitialFlyTo.current || hasUserInteracted.current) {
      return;
    }

    // 맵이 준비되지 않았으면 대기
    if (!isMapStyleLoaded || !mapRef.current) {
      return;
    }

    // 위치 로딩 중이면 대기
    if (isLocationLoading) {
      return;
    }

    // 위치가 있으면 flyTo
    if (storedLocation) {
      hasInitialFlyTo.current = true;
      // 자동 회전 중지 (flyTo와 충돌 방지)
      isAutoRotatingRef.current = false;
      setIsUserInteracting(true); // 자동 회전 useEffect가 재시작 안 되도록
      mapRef.current.flyTo({
        center: [storedLocation.lng, storedLocation.lat],
        zoom: 5,
        duration: 1500
      });
    }
  }, [
    isMapStyleLoaded,
    storedLocation,
    isLocationLoading,
    hasUserInteracted,
    isAutoRotatingRef,
    setIsUserInteracting
  ]);

  // (Globe 자동 회전 · viewStateRef sync · idle bounds 는 useMapViewState 훅 내부에서 처리)

  // Clear dropped pin when exiting bury mode
  // 의도: buryMode 토글에만 반응. 핸들러를 deps 에 넣으면 다른 상태 변경 시에도 패널 강제 닫힘.
  useEffect(() => {
    if (!buryMode) {
      clearPin();
    } else {
      // Close any open panels when entering bury mode
      handleTombstoneSelect(null);
      setSelectedPlace(null);
      setSelectedLandmark(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buryMode, clearPin]);

  // ============================================
  // Computed values
  // ============================================

  // Use API data instead of mock
  const displayTombstones = apiTombstones;

  // ============================================
  // Handlers (viewport 핸들러는 useMapViewState 에서 제공 — 위 destructure 참조)
  // ============================================

  // POI 랜드마크 필터·스타일 + 레이어 클릭은 useMapLayerHandlers 에서 단일 소스 관리

  // 사이드바 토글 시 map.resize() 호출
  // react-map-gl은 window.resize만 자동 감지함
  // Note: 디테일 패널은 이제 floating이라 지도 크기에 영향 없음
  useEffect(() => {
    if (!isMapStyleLoaded) return;

    // 애니메이션 (150ms) 완료 대기 후 resize
    const timer = setTimeout(() => {
      mapRef.current?.resize();
    }, 200);

    return () => clearTimeout(timer);
  }, [sidebarCollapsed, isMapStyleLoaded]);

  // Change region and fly to viewport (이동용 바로가기 - 상태 유지 안 함)
  const handleRegionChange = useCallback(
    (region: RegionType) => {
      isProgrammaticMove.current = true;
      setSearchedPlaceName(null); // 장소 칩 초기화
      // setCurrentRegion 안 함 - 그냥 이동만!

      if (!mapRef.current) {
        setViewState(REGION_VIEWPORTS[region]);
        isProgrammaticMove.current = false;
        return;
      }

      const target = REGION_VIEWPORTS[region];
      mapRef.current.flyTo({
        center: [target.longitude, target.latitude],
        zoom: target.zoom,
        duration: 1500
      });

      // flyTo 완료 후 플래그 리셋
      mapRef.current.once('idle', () => {
        isProgrammaticMove.current = false;
      });
    },
    [isProgrammaticMove, setViewState]
  );

  const handleNearMeClick = useCallback(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!mapRef.current) return;

        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });

        isProgrammaticMove.current = true;
        setSearchedPlaceName(null);
        mapRef.current.flyTo({
          center: [longitude, latitude],
          zoom: 12,
          duration: 1500
        });
        mapRef.current.once('idle', () => {
          isProgrammaticMove.current = false;
        });
      },
      (error) => {
        console.warn('Geolocation error:', error);
      }
    );
  }, [isProgrammaticMove]);

  // Handle place click (fly to location + show detail panel)
  const handlePlaceClick = useCallback(
    (data: PlaceClickData) => {
      if (!mapRef.current) return;

      isProgrammaticMove.current = true;
      setSearchedPlaceName(data.name);

      // Tombstone 선택 해제
      selectTombstone(null);

      // 지도에 마커 표시 (항상)
      setSelectedLandmark({
        name: data.name,
        city: data.city ?? '',
        lat: data.lat,
        lng: data.lng,
        icon: data.icon ?? '📍',
        tombstoneCount: data.tombstoneCount,
        totalRespects: data.totalRespects,
        todayBuriedCount: data.todayBuriedCount,
        slug: data.slug,
        googlePlaceId: data.googlePlaceId,
        trendingHashtags: data.trendingHashtags
      });

      // Place 선택 (slug가 있으면 디테일 패널 표시)
      if (data.slug) {
        setSelectedPlace({
          slug: data.slug,
          name: data.name,
          icon: data.icon ?? '📍'
        });
      } else {
        setSelectedPlace(null);
      }

      mapRef.current.flyTo({
        center: [data.lng, data.lat],
        zoom: 14,
        duration: 1500
      });
      mapRef.current.once('idle', () => {
        isProgrammaticMove.current = false;
      });
    },
    [selectTombstone, isProgrammaticMove]
  );

  // Handle tab change (clear selections) — 선택 해제는 marker-selection 의
  // selectTombstone 에 의존하므로 컴포넌트에서 합성한다.
  const handleTabChange = useCallback(
    (tab: MainTabType) => {
      if (tab === mainTab) return;
      selectTombstone(null);
      setSelectedPlace(null);
      setPreviousPlace(null);
      setMainTab(tab);
    },
    [mainTab, setMainTab, selectTombstone]
  );

  // Handle search result click (fly to location only - viewport based)
  const onSearchResultClick = useCallback(
    async (result: Parameters<typeof handleSearchResultClick>[0]) => {
      const location = await handleSearchResultClick(result);
      if (!location || !mapRef.current) return;

      isProgrammaticMove.current = true;
      setMainTab('graves');
      setSearchedPlaceName(location.name);

      // 먼저 기본 마커 표시 (로딩 중)
      setSelectedLandmark({
        name: location.name,
        city: '',
        lat: location.lat,
        lng: location.lng,
        icon: '📍'
      });

      // DB에서 place 통계 가져오기 (병렬로)
      // network-only: 캐시된 null 결과 방지 (burial 후 새 Place 반영)
      if (location.googlePlaceId) {
        urqlClient
          .query(
            PLACE_STATS_BY_GOOGLE_ID_QUERY,
            { googlePlaceId: location.googlePlaceId },
            { requestPolicy: 'network-only' }
          )
          .toPromise()
          .then((res) => {
            const place = res.data?.placeByGoogleId;
            if (place) {
              setSelectedLandmark({
                name: place.name,
                city: place.city ?? '',
                lat: location.lat,
                lng: location.lng,
                icon: getPlaceIcon(place.primaryType),
                tombstoneCount: place.tombstoneCount,
                totalRespects: place.totalRespects,
                todayBuriedCount: place.todayBuriedCount,
                slug: place.slug,
                googlePlaceId: place.googlePlaceId,
                trendingHashtags: place.trendingHashtags ?? undefined
              });
            }
          });
      }

      mapRef.current.flyTo({
        center: [location.lng, location.lat],
        zoom: 14,
        duration: 1500
      });
      mapRef.current.once('idle', () => {
        isProgrammaticMove.current = false;
      });
    },
    [handleSearchResultClick, setMainTab, urqlClient, isProgrammaticMove]
  );

  // Handle hashtag click (set filter)
  const onHashtagClick = useCallback(
    (tag: string) => {
      handleSearchHashtagClick(tag);
      setHashtag(tag);
    },
    [handleSearchHashtagClick, setHashtag]
  );

  // 모바일 시트 높이 계산
  const _getMobileSheetHeight = () => {
    switch (mobileSheetState) {
      case 'collapsed':
        return 'h-20';
      case 'half':
        return 'h-[50vh]';
      case 'full':
        return 'h-[85vh]';
    }
  };

  // 시트 토글
  const _toggleMobileSheet = () => {
    if (mobileSheetState === 'collapsed') setMobileSheetState('half');
    else if (mobileSheetState === 'half') setMobileSheetState('full');
    else setMobileSheetState('collapsed');
  };

  // ============================================
  // Map Layer 이벤트 핸들러 (POI 스타일 + 레이어 클릭)
  // ============================================
  const handleLandmarkSelect = useCallback(
    ({ name, lng, lat }: LandmarkSelection) => {
      setMainTab('graves');
      setSearchedPlaceName(name);
      setSelectedLandmark({ name, city: '', lat, lng, icon: '📍' });
    },
    [setMainTab]
  );

  const { handleLayerClick } = useMapLayerHandlers({
    mapRef,
    isMapStyleLoaded,
    buryMode,
    selectedId,
    viewZoom: viewState.zoom,
    onTombstoneSelect: handleTombstoneSelect,
    onBuryMapClick: handleBuryMapClick,
    onLandmarkSelect: handleLandmarkSelect
  });

  return (
    <div className='flex h-screen w-full flex-col bg-[#0a1525]'>
      {/* ============================================ */}
      {/* Full-Width Header (Desktop) */}
      {/* ============================================ */}
      {isDesktop && (
        <MapDesktopHeader
          searchQuery={searchQuery}
          searchResults={searchResults}
          hashtagResults={hashtagResults}
          isSearching={isSearching}
          showSearchResults={showSearchResults}
          popularHashtags={trendingHashtags}
          userLocation={userLocation}
          onSearchChange={handleSearch}
          onSearchResultClick={onSearchResultClick}
          onHashtagClick={onHashtagClick}
          onSearchFocus={() => setShowSearchResults(true)}
          onSearchBlur={() => setShowSearchResults(false)}
        />
      )}

      {/* ============================================ */}
      {/* Desktop Layout (Master-Detail 이중 사이드바) */}
      {/* ============================================ */}
      {isDesktop ? (
        <div className='flex flex-1 overflow-hidden'>
          {/* ============================================ */}
          {/* Left: Master List Panel (384px) */}
          {/* ============================================ */}
          <MapDesktopSidebar
            isCollapsed={sidebarCollapsed}
            mainTab={mainTab}
            onTabChange={handleTabChange}
            tombstones={displayTombstones}
            totalCount={totalCount}
            fetching={fetching}
            fetchingMore={fetchingMore}
            selectedId={selectedId}
            onTombstoneSelect={handleTombstoneSelect}
            loadMoreRef={loadMoreRef}
            activeSort={activeSort}
            onSortChange={handleSortChange}
            hashtag={filters.hashtag}
            onHashtagClear={() => setHashtag(null)}
            bounds={bounds}
            userLocation={userLocation}
            onPlaceClick={handlePlaceClick}
          />

          {/* Right: Map (fills remaining space) */}
          <MapCanvas
            mapRef={mapRef}
            containerRef={mapContainerRef}
            viewState={viewState}
            onMove={handleMapMove}
            onMoveStart={handleMapMoveStart}
            onMoveEnd={handleMapMoveEnd}
            onDragStart={handleMapDragStart}
            onZoomStart={handleMapZoomStart}
            onDragEnd={handleMapDragEnd}
            onZoomEnd={handleMapZoomEnd}
            markers={markers}
            selectedId={selectedId}
            hoveredId={hoveredId}
            fetching={fetching}
            isMapStyleLoaded={isMapStyleLoaded}
            chipImagesLoaded={chipImagesLoaded}
            onMapStyleLoaded={() => setIsMapStyleLoaded(true)}
            onChipImagesLoaded={() => setChipImagesLoaded(true)}
            buryMode={buryMode}
            droppedPin={droppedPin}
            selectedLandmark={selectedLandmark}
            onLandmarkClose={() => setSelectedLandmark(null)}
            userLocation={userLocation}
            onLayerClick={handleLayerClick}
            onTombstoneHover={handleTombstoneHover}
          >
            {/* Map 영역 위에 오버레이되는 컨트롤/패널들 */}

            {/* Bury Mode: POI 선택 패널 */}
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

            {/* 선택된 장소 패널 (Places 탭 클릭 / 검색 결과 클릭) */}
            {/* selectedPlace가 있으면 오른쪽 PlaceDetailPanel이 열리므로 이 패널은 숨김 */}
            {!buryMode && selectedLandmark && !selectedPlace && (
              <MapLandmarkPanel
                selectedLandmark={selectedLandmark}
                onClose={() => setSelectedLandmark(null)}
              />
            )}

            {/* List Toggle Button */}
            <MapControlButton
              onClick={() => setSidebarOpen(sidebarCollapsed)}
              className='absolute top-4 left-4 z-20'
              title={sidebarCollapsed ? 'Show list' : 'Hide list'}
              icon={
                sidebarCollapsed ? (
                  <PanelLeftOpen className='h-5 w-5' />
                ) : (
                  <PanelLeftClose className='h-5 w-5' />
                )
              }
            />

            {/* Map Controls - Jump to Region (Dropdown) - map 모드에서만 */}
            {viewMode === 'map' && (
              <div className='absolute top-4 left-16 z-20'>
                <div className='relative'>
                  <MapControlButton
                    onClick={() => setShowRegionSelector(!showRegionSelector)}
                    title='Jump to region'
                    icon={<Navigation2 className='h-5 w-5' />}
                  />

                  {/* Dropdown */}
                  {showRegionSelector && (
                    <div className='absolute top-12 left-0 min-w-36 rounded-xl bg-zinc-900/95 p-1 shadow-lg backdrop-blur-sm'>
                      {REGIONS.map((region) => (
                        <button
                          key={region.key}
                          onClick={() => {
                            handleRegionChange(region.key);
                            setShowRegionSelector(false);
                          }}
                          className='flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-all hover:bg-zinc-700 hover:text-white'
                        >
                          <region.Icon className='h-4 w-4' />
                          <span>{region.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Map Floating Controls - Single Row - map 모드에서만 */}
            {viewMode === 'map' && (
              <div className='absolute top-4 right-4 z-20 flex items-center gap-2'>
                {/* Bury Here (icon-only) */}
                <MapControlButton
                  onClick={() => setBuryMode(!buryMode)}
                  variant={buryMode ? 'danger' : 'default'}
                  title={buryMode ? 'Cancel' : 'Bury Here'}
                  icon={<Shovel className='h-5 w-5' />}
                />

                {/* Compass - Reset bearing */}
                <MapControlButton
                  onClick={() => {
                    mapRef.current?.easeTo({
                      bearing: 0,
                      pitch: 0,
                      duration: 500
                    });
                  }}
                  title='Reset direction'
                  icon={<Compass className='h-5 w-5' />}
                />

                {/* My Location */}
                <MapControlButton
                  onClick={handleNearMeClick}
                  title='My Location'
                  icon={<LocateFixed className='h-5 w-5' />}
                />
              </div>
            )}

            {/* ============================================ */}
            {/* Floating Detail Panel */}
            {/* ============================================ */}
            <FloatingDetailPanel
              isOpen={!!((selectedId && detailData) || selectedPlace)}
              onClose={() => {
                handleTombstoneSelect(null);
                setSelectedPlace(null);
                setPreviousPlace(null);
              }}
              position='bottom-left'
              showCloseButton={false}
            >
              {selectedId && detailData ? (
                <TombstoneDetailPanel
                  tombstoneId={selectedId}
                  initialData={detailData}
                  fetching={detailFetching}
                  breadcrumb={
                    previousPlace
                      ? {
                          label: previousPlace.name,
                          icon: previousPlace.icon,
                          onClick: () => {
                            selectTombstone(null);
                            setSelectedPlace(previousPlace);
                            setPreviousPlace(null);
                          }
                        }
                      : undefined
                  }
                  onBack={() => {
                    if (previousPlace) {
                      selectTombstone(null);
                      setSelectedPlace(previousPlace);
                      setPreviousPlace(null);
                    } else {
                      handleTombstoneSelect(null);
                    }
                  }}
                  onClose={() => {
                    handleTombstoneSelect(null);
                    setPreviousPlace(null);
                  }}
                />
              ) : selectedPlace ? (
                <PlaceDetailPanel
                  placeSlug={selectedPlace.slug}
                  placeName={selectedPlace.name}
                  placeIcon={selectedPlace.icon}
                  onBack={() => setSelectedPlace(null)}
                  onTombstoneSelect={(id) => handleTombstoneSelect(id, true)}
                />
              ) : null}
            </FloatingDetailPanel>
          </MapCanvas>

          {/* Desktop: Detail Panel이 Popup 대신 사용됨 (TombstoneDetailPanel) */}
        </div>
      ) : (
        /* ============================================ */
        /* Mobile Layout - New MobileMapLayout Component */
        /* ============================================ */
        <MobileMapLayout
          mapRef={mapRef}
          viewState={viewState}
          onViewStateChange={setViewState}
          markers={markers}
          tombstones={apiTombstones}
          totalCount={totalCount}
          fetching={fetching}
          fetchingMore={fetchingMore}
          hasNextPage={hasNextPage}
          fetchMore={fetchMore}
          trendingHashtags={trendingHashtags}
          userLocation={userLocation}
          onLocateUser={handleNearMeClick}
          bounds={bounds}
          onBoundsChange={setBounds}
          selectedId={selectedId}
          hoveredId={hoveredId}
          onSelectTombstone={handleTombstoneSelect}
          onHoverTombstone={hoverTombstone}
          sort={sort}
          hashtag={hashtag}
          onSortChange={setSort}
          onHashtagChange={setHashtag}
          selectedLandmark={selectedLandmark}
          onSelectLandmark={setSelectedLandmark}
          isMapStyleLoaded={isMapStyleLoaded}
          chipImagesLoaded={chipImagesLoaded}
          onMapStyleLoaded={() => setIsMapStyleLoaded(true)}
          onChipImagesLoaded={() => setChipImagesLoaded(true)}
        />
      )}
    </div>
  );
}
