'use client';

/**
 * MapSearchBar Component
 *
 * 지도 검색바 + 드롭다운 UI
 * - 장소 검색 (Google Places)
 * - 해시태그 검색
 * - 주변 장소 목록
 * - 핫스팟 바로가기
 * - 트렌딩 해시태그
 */

import {
  formatDistance,
  getPlaceIcon,
  type PlaceResult
} from '@/lib/googlePlaces';
import { Hash, MapPin, Search, TrendingUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PlacePrediction } from '@/lib/googlePlaces';
import type { HashtagResult } from '../hooks/useMapSearch';

// ============================================
// 타입 정의
// ============================================

interface Hotspot {
  city: string;
  lat: number;
  lng: number;
  count: number;
}

interface _Landmark {
  name: string;
  city: string;
  lat: number;
  lng: number;
  icon: string;
  googlePlaceId?: string;
}

export interface MapSearchBarProps {
  // 검색 상태
  searchQuery: string;
  searchResults: PlacePrediction[];
  hashtagResults: HashtagResult[];
  isSearching: boolean;
  showSearchResults: boolean;

  // 추가 데이터
  popularHashtags?: HashtagResult[];
  userLocation?: { lat: number; lng: number } | null;
  nearbyPlaces?: PlaceResult[];
  isLoadingNearby?: boolean;

  // 이벤트 핸들러
  onSearchChange: (query: string) => void;
  onSearchResultClick: (result: PlacePrediction) => void;
  onHashtagClick: (tag: string) => void;
  onHotspotClick?: (hotspot: Hotspot) => void;
  onNearbyPlaceClick?: (place: PlaceResult) => void;
  onFocus?: () => void;
  onBlur?: () => void;

  // 스타일
  className?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapSearchBar({
  searchQuery,
  searchResults,
  hashtagResults,
  isSearching,
  showSearchResults,
  popularHashtags = [],
  userLocation,
  nearbyPlaces = [],
  isLoadingNearby = false,
  onSearchChange,
  onSearchResultClick,
  onHashtagClick,
  onHotspotClick: _onHotspotClick,
  onNearbyPlaceClick,
  onFocus,
  onBlur,
  className = ''
}: MapSearchBarProps) {
  return (
    <div className={`relative ${className}`}>
      {/* 검색 입력 */}
      <div className='flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2.5'>
        <Search className='h-4 w-4 text-zinc-500' />
        <input
          type='text'
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={onFocus}
          onBlur={() => setTimeout(() => onBlur?.(), 200)}
          placeholder='Search places or #hashtags...'
          className='flex-1 bg-transparent text-sm text-white placeholder-zinc-500 outline-none'
        />
        {isSearching && (
          <div className='border-t-brand-secondary h-4 w-4 animate-spin rounded-full border-2 border-zinc-600' />
        )}
      </div>

      {/* 검색 드롭다운 */}
      <AnimatePresence>
        {showSearchResults && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className='absolute top-14 right-0 left-0 z-50 max-h-[60vh] overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900/95 shadow-2xl backdrop-blur-xl'
          >
            {/* 해시태그 결과 */}
            {hashtagResults.length > 0 && searchQuery && (
              <div className='border-b border-zinc-800 p-2'>
                <p className='mb-1.5 px-2 text-xs font-medium text-zinc-500'>
                  <Hash className='text-brand mr-1 inline h-3 w-3' />
                  Hashtags
                </p>
                {hashtagResults.map((h) => (
                  <button
                    key={h.tag}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onHashtagClick(h.tag);
                    }}
                    className='flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-zinc-800'
                  >
                    <span className='text-sm text-white'>#{h.tag}</span>
                    <span className='text-brand text-xs'>{h.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* 장소 검색 결과 */}
            {searchResults.length > 0 && (
              <div className='border-b border-zinc-800 p-2'>
                <p className='mb-1.5 px-2 text-xs font-medium text-zinc-500'>
                  <MapPin className='text-brand-secondary mr-1 inline h-3 w-3' />
                  Places
                </p>
                {searchResults.map((result) => (
                  <button
                    key={result.placeId}
                    onMouseDown={(e) => {
                      e.preventDefault(); // blur 방지
                      onSearchResultClick(result);
                    }}
                    className='flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-zinc-800'
                  >
                    <MapPin className='text-brand-secondary h-4 w-4 flex-shrink-0' />
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm text-white'>
                        {result.mainText}
                      </p>
                      {result.secondaryText && (
                        <p className='truncate text-xs text-zinc-500'>
                          {result.secondaryText}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 빈 검색창일 때: Near Me, Hotspots, Trending */}
            {!searchQuery && (
              <>
                {/* Near Me */}
                {userLocation && (
                  <div className='border-b border-zinc-800 p-2'>
                    <p className='mb-2 px-2 text-xs font-medium text-zinc-500'>
                      <MapPin className='text-brand-secondary mr-1 inline h-3 w-3' />
                      Near Me
                    </p>
                    {isLoadingNearby ? (
                      <div className='flex items-center justify-center py-4'>
                        <div className='border-t-brand-secondary h-4 w-4 animate-spin rounded-full border-2 border-zinc-600' />
                        <span className='ml-2 text-xs text-zinc-500'>
                          Finding places...
                        </span>
                      </div>
                    ) : nearbyPlaces.length > 0 ? (
                      <div className='space-y-0.5'>
                        {nearbyPlaces.map((place) => (
                          <button
                            key={place.placeId}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onNearbyPlaceClick?.(place);
                            }}
                            className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors hover:bg-zinc-800'
                          >
                            {(() => {
                              const PlaceIcon = getPlaceIcon(place.primaryType);
                              return (
                                <PlaceIcon
                                  className='h-4 w-4 text-zinc-400'
                                  weight='light'
                                />
                              );
                            })()}
                            <div className='min-w-0 flex-1'>
                              <p className='truncate text-sm text-white'>
                                {place.name}
                              </p>
                            </div>
                            <span className='text-brand-secondary shrink-0 text-xs'>
                              {formatDistance(place.distance || 0)}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className='py-3 text-center text-xs text-zinc-500'>
                        No places found nearby
                      </p>
                    )}
                  </div>
                )}

                {/* Trending Hashtags */}
                {popularHashtags.length > 0 && (
                  <div className='p-2'>
                    <p className='mb-2 px-2 text-xs font-medium text-zinc-500'>
                      <TrendingUp className='text-brand mr-1 inline h-3 w-3' />
                      Trending Hashtags
                    </p>
                    <div className='flex flex-wrap gap-1.5 px-2'>
                      {popularHashtags.slice(0, 10).map((h) => (
                        <button
                          key={h.tag}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            onHashtagClick(h.tag);
                          }}
                          className='bg-brand-muted text-brand hover:bg-brand/30 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors'
                        >
                          <span>#{h.tag}</span>
                          <span className='text-brand/70'>{h.count}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 검색 결과 없음 */}
            {searchQuery &&
              searchResults.length === 0 &&
              hashtagResults.length === 0 &&
              !isSearching && (
                <div className='p-8 text-center text-sm text-zinc-500'>
                  No results for &quot;{searchQuery}&quot;
                </div>
              )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
