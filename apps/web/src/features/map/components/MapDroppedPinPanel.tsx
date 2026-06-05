'use client';

/**
 * MapDroppedPinPanel Component
 *
 * 핀 드롭 후 POI 선택 UI 패널
 * - 주변 POI 목록 표시
 * - 지역만 선택 옵션
 * - Bury Here 버튼
 */

import {
  formatDistance,
  getPlaceIcon,
  type PlaceResult
} from '@/lib/googlePlaces';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/button';

// ============================================
// 타입 정의
// ============================================

// NearbyPoi는 PlaceResult 타입과 호환 (하위 호환성 유지)
export type NearbyPoi = PlaceResult;

export interface AreaInfo {
  neighborhood?: string | null;
  city?: string | null;
  country?: string | null;
}

export interface DroppedPinData {
  lat: number;
  lng: number;
  locationName?: string;
  isLoading?: boolean;
  nearbyPois: NearbyPoi[];
  areaInfo?: AreaInfo;
  selectedPoi?: NearbyPoi | null;
  selectedArea?: boolean;
  zoomLevel?: number;
}

export interface MapDroppedPinPanelProps {
  droppedPin: DroppedPinData | null;
  onClose: () => void;
  onSelectPoi: (poi: NearbyPoi) => void;
  onSelectAreaOnly: () => void;
  onBuryHere: () => void;
  isBuryNavigating: boolean;
}

// ============================================
// 헬퍼 함수
// ============================================

function getAreaDisplayName(
  areaInfo: AreaInfo,
  zoomLevel: number = 10
): string {
  const { neighborhood, city, country } = areaInfo;
  if (zoomLevel < 6) {
    // 세계/대륙 뷰: 국가만
    return country || city || '';
  } else if (zoomLevel < 11) {
    // 국가/지역 뷰: 도시, 국가
    return [city, country].filter(Boolean).join(', ') || neighborhood || '';
  } else {
    // 상세 뷰: 동네, 도시
    return [neighborhood, city].filter(Boolean).join(', ') || country || '';
  }
}

function getBuryLocationName(
  areaInfo: AreaInfo,
  zoomLevel: number = 10
): string {
  const { neighborhood, city, country } = areaInfo;
  if (zoomLevel < 6) {
    return country || city || '';
  } else if (zoomLevel < 11) {
    return city || country || '';
  } else {
    return neighborhood || city || country || '';
  }
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapDroppedPinPanel({
  droppedPin,
  onClose,
  onSelectPoi,
  onSelectAreaOnly,
  onBuryHere,
  isBuryNavigating
}: MapDroppedPinPanelProps) {
  if (!droppedPin) return null;

  const hasSelection = droppedPin.selectedPoi || droppedPin.selectedArea;

  return (
    <AnimatePresence>
      {droppedPin && (
        <motion.div
          className='absolute bottom-52 left-1/2 z-[45] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-24'
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
        >
          <div className='rounded-2xl border border-zinc-700 bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-xl'>
            {/* 로딩 상태 */}
            {droppedPin.isLoading ? (
              <div className='flex items-center justify-center gap-3 py-4'>
                <span className='border-t-brand h-5 w-5 animate-spin rounded-full border-2 border-zinc-600' />
                <span className='text-sm text-zinc-400'>
                  Searching nearby places...
                </span>
              </div>
            ) : (
              <>
                {/* 헤더 */}
                <div className='mb-3 flex items-center justify-between'>
                  <p className='text-sm font-medium text-zinc-400'>
                    📍 Tag a place
                  </p>
                  <button
                    onClick={onClose}
                    className='rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white'
                  >
                    <X className='h-4 w-4' />
                  </button>
                </div>

                {/* POI 칩들 + 지역 칩 */}
                <div className='mb-3 flex flex-wrap gap-2'>
                  {/* 주변 POI들 */}
                  {droppedPin.nearbyPois.map((poi) => (
                    <button
                      key={poi.placeId}
                      onClick={() => onSelectPoi(poi)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
                        droppedPin.selectedPoi?.placeId === poi.placeId &&
                        !droppedPin.selectedArea
                          ? 'bg-brand ring-brand/50 text-white ring-2'
                          : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {(() => {
                        const PoiIcon = getPlaceIcon(poi.primaryType);
                        return <PoiIcon className='h-4 w-4' weight='light' />;
                      })()}
                      <span className='max-w-[120px] truncate'>{poi.name}</span>
                      {poi.distance && (
                        <span className='text-xs text-zinc-500'>
                          {formatDistance(poi.distance)}
                        </span>
                      )}
                    </button>
                  ))}
                  {/* 지역만 선택 옵션 (POI 없이) */}
                  {droppedPin.areaInfo &&
                    (droppedPin.areaInfo.city ||
                      droppedPin.areaInfo.country) && (
                      <button
                        onClick={onSelectAreaOnly}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
                          droppedPin.selectedArea
                            ? 'bg-emerald-500 text-white ring-2 ring-emerald-400/50'
                            : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300'
                        }`}
                      >
                        <span>🏘️</span>
                        <span className='max-w-[150px] truncate'>
                          {getAreaDisplayName(
                            droppedPin.areaInfo,
                            droppedPin.zoomLevel
                          )}
                        </span>
                      </button>
                    )}
                </div>

                {/* 선택된 장소 표시 + Bury 버튼 */}
                <div className='flex items-center gap-3'>
                  <div className='min-w-0 flex-1'>
                    {droppedPin.selectedPoi && !droppedPin.selectedArea ? (
                      <p className='truncate text-sm text-white'>
                        <span className='text-zinc-500'>Bury at</span>{' '}
                        <span className='font-semibold'>
                          {droppedPin.selectedPoi.name}
                        </span>
                      </p>
                    ) : droppedPin.selectedArea && droppedPin.areaInfo ? (
                      <p className='truncate text-sm text-white'>
                        <span className='text-zinc-500'>Bury in</span>{' '}
                        <span className='font-semibold'>
                          {getBuryLocationName(
                            droppedPin.areaInfo,
                            droppedPin.zoomLevel
                          ) || droppedPin.locationName}
                        </span>
                      </p>
                    ) : (
                      <p className='text-sm text-zinc-500'>
                        Select a place or area
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={onBuryHere}
                    disabled={isBuryNavigating || !hasSelection}
                    variant='brand'
                    size='sm'
                  >
                    {isBuryNavigating ? (
                      <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white' />
                    ) : (
                      'Bury Here'
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
