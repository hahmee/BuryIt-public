'use client';

/**
 * MobileMapDrawer
 *
 * 모바일 Map 페이지용 바텀 드로어
 * - 2단계 스냅: 접힘(56px) ↔ 열림(85%)
 * - Graves / Places 탭 전환
 */

import { useState, useEffect, useCallback } from 'react';
import { Drawer } from 'vaul';
import { motion } from 'motion/react';
import { Skull, MapPin } from '@phosphor-icons/react';
import { MobileGravesList } from './MobileGravesList';
import { MobileGraveDetail } from './MobileGraveDetail';
import { MobilePlacesList, type PlaceClickData } from './MobilePlacesList';
import type { Tombstone } from '@/gql/graphql';
import type { Bounds } from '../MapView';

// ============================================
// 타입 정의
// ============================================

export type DrawerSnapPoint = number | string;
export type MainTabType = 'graves' | 'places';

export interface MobileMapDrawerProps {
  view: 'list' | 'detail';
  mainTab: MainTabType;
  selectedId: string | null;

  // Graves
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  hasNextPage: boolean;
  fetchMore: () => void;

  // Graves 필터
  sort: 'hot' | 'new' | 'respect';
  hashtag: string | null;
  onSortChange: (sort: 'hot' | 'new' | 'respect') => void;
  onHashtagChange: (hashtag: string | null) => void;

  // Places
  bounds: Bounds | null;
  userLocation: { lat: number; lng: number; country?: string } | null;

  // 핸들러
  onTabChange: (tab: MainTabType) => void;
  onSelectTombstone: (id: string | null) => void;
  onSelectPlace: (data: PlaceClickData) => void;
  onClose: () => void;

  // 외부에서 드로어 접기
  shouldCollapse?: boolean;
  onCollapseHandled?: () => void;

  // 외부에서 드로어 펼치기
  shouldExpand?: boolean;
  onExpandHandled?: () => void;

  // 드로어 상태 알림
  onExpandedChange?: (isExpanded: boolean) => void;
}

// ============================================
// 상수
// ============================================

const LIST_SNAP_POINTS: (number | string)[] = [0.25, 0.85];
const DETAIL_SNAP_POINTS: (number | string)[] = [0.25, 0.85];
const COLLAPSED_SNAP = 0.25;
const EXPANDED_SNAP = 0.85;

// ============================================
// 컴포넌트
// ============================================

export function MobileMapDrawer({
  view,
  mainTab,
  selectedId,
  tombstones,
  totalCount,
  fetching,
  fetchingMore,
  hasNextPage,
  fetchMore,
  sort,
  hashtag,
  onSortChange,
  onHashtagChange,
  bounds,
  userLocation,
  onTabChange,
  onSelectTombstone,
  onSelectPlace,
  onClose,
  shouldCollapse,
  onCollapseHandled,
  shouldExpand,
  onExpandHandled,
  onExpandedChange
}: MobileMapDrawerProps) {
  const [snap, setSnap] = useState<number | string | null>(COLLAPSED_SNAP);
  const [mounted, setMounted] = useState(false);

  // 클라이언트 마운트 후 렌더링 (Portal/SSR 이슈 방지)
  useEffect(() => {
    setMounted(true);
    // 마운트 직후 초기 스냅 포인트 명시적 설정 (모바일 초기 렌더링 이슈 방지)
    const timer = setTimeout(() => {
      setSnap(COLLAPSED_SNAP);
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  const snapPoints = view === 'detail' ? DETAIL_SNAP_POINTS : LIST_SNAP_POINTS;
  const isCollapsed = snap === COLLAPSED_SNAP || snap === null;

  // Detail 뷰로 전환 시 70%로 열기
  useEffect(() => {
    if (view === 'detail' && selectedId) {
      setSnap(EXPANDED_SNAP);
    }
  }, [view, selectedId]);

  // 외부에서 접기 요청 시
  useEffect(() => {
    if (shouldCollapse) {
      // detail 뷰든 list 뷰든 접힌 상태가 아니면 접기
      if (!isCollapsed) {
        setSnap(COLLAPSED_SNAP);
      }
      onCollapseHandled?.();
    }
  }, [shouldCollapse, isCollapsed, onCollapseHandled]);

  // 외부에서 펼치기 요청 시
  useEffect(() => {
    if (shouldExpand) {
      if (isCollapsed) {
        setSnap(EXPANDED_SNAP);
      }
      onExpandHandled?.();
    }
  }, [shouldExpand, isCollapsed, onExpandHandled]);

  // 드로어 펼침 상태 알림
  useEffect(() => {
    onExpandedChange?.(!isCollapsed);
  }, [isCollapsed, onExpandedChange]);

  const handleBack = useCallback(() => {
    setSnap(EXPANDED_SNAP);
    onClose();
  }, [onClose]);

  const handleSelectFromList = useCallback(
    (id: string) => {
      onSelectTombstone(id);
      setSnap(EXPANDED_SNAP);
    },
    [onSelectTombstone]
  );

  const handleSelectPlace = useCallback(
    (data: PlaceClickData) => {
      onSelectPlace(data);
      // 장소 선택 시 drawer 접기 (지도에서 마커 + 패널 보이게)
      setSnap(COLLAPSED_SNAP);
    },
    [onSelectPlace]
  );

  const handleSnapChange = useCallback(
    (newSnap: number | string | null) => {
      // detail 뷰에서 드래그로 접으려는 시도 방지 (프로그래매틱 접기는 허용)
      // 프로그래매틱 접기는 setSnap 직접 호출로 처리됨
      if (
        view === 'detail' &&
        (newSnap === COLLAPSED_SNAP || newSnap === null)
      ) {
        return;
      }
      setSnap(newSnap);
    },
    [view]
  );

  // 탭 전환
  const handleTabChange = useCallback(
    (tab: MainTabType) => {
      onTabChange(tab);
    },
    [onTabChange]
  );

  // 마운트 전에는 렌더링하지 않음 (모바일 Portal 이슈 방지)
  if (!mounted) return null;

  return (
    <Drawer.Root
      open={true}
      snapPoints={snapPoints}
      activeSnapPoint={snap}
      setActiveSnapPoint={handleSnapChange}
      fadeFromIndex={view === 'detail' ? 0 : 1}
      modal={false}
      dismissible={true}
      onClose={() => setSnap(COLLAPSED_SNAP)}
      shouldScaleBackground={false}
    >
      <Drawer.Portal>
        <Drawer.Content
          className='fixed inset-x-0 bottom-0 z-40 flex flex-col rounded-t-2xl border-t border-zinc-700 bg-zinc-800 shadow-2xl transition-transform duration-300 ease-out outline-none'
          style={{
            height: 'min(85vh, 85dvh)',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }}
        >
          <Drawer.Title className='sr-only'>Map content panel</Drawer.Title>
          <Drawer.Description className='sr-only'>
            Drag to expand. Switch between Graves and Places.
          </Drawer.Description>

          {/* 드래그 핸들 */}
          <div className='flex justify-center pt-3 pb-2'>
            <div className='h-1.5 w-12 rounded-full bg-zinc-500' />
          </div>

          {/* Expanded 상태: 탭 바 (pill 스타일 + 슬라이딩 인디케이터) */}
          {!isCollapsed && view === 'list' && (
            <div className='shrink-0 px-4 pb-3'>
              <div className='relative flex rounded-2xl bg-zinc-800/60 p-1'>
                {/* 슬라이딩 인디케이터 */}
                <motion.div
                  className='absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-zinc-700 shadow-sm'
                  initial={false}
                  animate={{
                    x: mainTab === 'graves' ? 4 : 'calc(100% + 4px)'
                  }}
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
                <button
                  onClick={() => handleTabChange('graves')}
                  className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-colors duration-200 ${
                    mainTab === 'graves'
                      ? 'text-white'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Skull
                    className='h-4 w-4'
                    weight={mainTab === 'graves' ? 'fill' : 'regular'}
                  />
                  Graves
                  {mainTab === 'graves' && (
                    <span className='rounded-full bg-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-300'>
                      {totalCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => handleTabChange('places')}
                  className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-colors duration-200 ${
                    mainTab === 'places'
                      ? 'text-white'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <MapPin
                    className='h-4 w-4'
                    weight={mainTab === 'places' ? 'fill' : 'regular'}
                  />
                  Places
                </button>
              </div>
            </div>
          )}

          {/* 컨텐츠 */}
          <div className='flex-1 overflow-hidden'>
            {view === 'detail' && selectedId ? (
              <MobileGraveDetail
                id={selectedId}
                onBack={handleBack}
                onClose={handleBack}
              />
            ) : isCollapsed ? null : mainTab === 'graves' ? (
              <MobileGravesList
                tombstones={tombstones}
                totalCount={totalCount}
                fetching={fetching}
                fetchingMore={fetchingMore}
                hasNextPage={hasNextPage}
                fetchMore={fetchMore}
                sort={sort}
                hashtag={hashtag}
                selectedId={selectedId}
                onSortChange={onSortChange}
                onHashtagChange={onHashtagChange}
                onSelectTombstone={handleSelectFromList}
              />
            ) : (
              <MobilePlacesList
                bounds={bounds}
                userLocation={userLocation}
                onPlaceClick={handleSelectPlace}
              />
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
