'use client';

/**
 * PlacesTab
 *
 * MapView 사이드바의 Places 탭 컴포넌트
 * - Hot Places (뷰포트 기반 / 글로벌)
 * - Near Me (사용자 위치 기반)
 */

import { useState } from 'react';
import { Flame, Globe, Loader2, MapPin, Navigation } from 'lucide-react';
import { Skull, Sparkle, Flower } from '@phosphor-icons/react';
import { ToggleChip } from '@/components/ui/chip';
import {
  usePlacesInViewport,
  useNearbyPlaces,
  getPlaceIcon,
  getNearbySourceLabel,
  type PlaceInViewport,
  type TrendingHashtag
} from '@/features/map/hooks/usePlacesInViewport';
import type { Bounds } from './MapView';

// ============================================
// Types
// ============================================

type PlacesSubTab = 'hot' | 'near';

export interface PlaceClickData {
  placeId: string;
  lat: number;
  lng: number;
  name: string;
  city?: string;
  icon?: string;
  tombstoneCount?: number;
  totalRespects?: number;
  todayBuriedCount?: number;
  slug?: string;
  googlePlaceId?: string;
  trendingHashtags?: TrendingHashtag[];
}

export interface PlacesTabProps {
  bounds: Bounds | null;
  userLocation: { lat: number; lng: number; country?: string } | null;
  onPlaceClick: (data: PlaceClickData) => void;
  onPlaceHover?: (placeId: string | null) => void;
}

// ============================================
// Component
// ============================================

export function PlacesTab({
  bounds,
  userLocation,
  onPlaceClick,
  onPlaceHover
}: PlacesTabProps) {
  const [activeTab, setActiveTab] = useState<PlacesSubTab>('hot');

  const { places, fetching, isGlobal } = usePlacesInViewport({
    bounds,
    limit: 20,
    debounceMs: 300
  });

  const {
    places: nearbyPlaces,
    source: nearbySource,
    fetching: nearbyFetching
  } = useNearbyPlaces({
    lat: userLocation?.lat ?? null,
    lng: userLocation?.lng ?? null,
    country: userLocation?.country,
    limit: 20,
    enabled: !!userLocation
  });

  // Compact List Item (Graves 탭과 동일한 스타일)
  const renderPlaceListItem = (place: PlaceInViewport, idx: number) => {
    const IconComponent = getPlaceIcon(place.primaryType);
    const graveCount = place.tombstoneCount - (place.ascendedCount ?? 0);

    return (
      <button
        key={place.id}
        onClick={() =>
          onPlaceClick({
            placeId: place.id,
            lat: place.latitude,
            lng: place.longitude,
            name: place.name,
            city: place.city ?? undefined,
            tombstoneCount: place.tombstoneCount,
            totalRespects: place.totalRespects,
            todayBuriedCount: place.todayBuriedCount,
            slug: place.slug ?? undefined,
            googlePlaceId: place.googlePlaceId ?? undefined,
            trendingHashtags: place.trendingHashtags
          })
        }
        onMouseEnter={() => onPlaceHover?.(place.id)}
        onMouseLeave={() => onPlaceHover?.(null)}
        className='flex w-full items-start gap-2 border-b border-zinc-800/50 px-3 py-2.5 text-left transition-all hover:bg-zinc-800/30'
      >
        {/* Icon */}
        <IconComponent
          className='h-5 w-5 shrink-0 text-zinc-400'
          weight='light'
        />

        {/* Content */}
        <div className='min-w-0 flex-1'>
          {/* Name */}
          <h4 className='line-clamp-1 text-base font-medium text-zinc-300'>
            {place.name}
          </h4>

          {/* Location */}
          <p className='mt-0.5 truncate text-sm text-zinc-500'>
            {place.city || place.country || ''}
          </p>

          {/* Stats */}
          <div className='mt-1.5 flex items-center gap-3 text-sm text-zinc-600'>
            <span className='flex items-center gap-1 text-orange-400'>
              <Skull className='h-3.5 w-3.5' weight='light' />
              {graveCount}
            </span>
            {(place.ascendedCount ?? 0) > 0 && (
              <span className='flex items-center gap-1 text-amber-400'>
                <Sparkle className='h-3.5 w-3.5' weight='light' />
                {place.ascendedCount}
              </span>
            )}
            <span className='flex items-center gap-1 text-pink-400'>
              <Flower className='h-3.5 w-3.5' weight='light' />
              {place.totalRespects}
            </span>
          </div>
        </div>

        {/* Rank badge (optional for top 3) */}
        {idx < 3 && (
          <span className='shrink-0 rounded-full bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-medium text-orange-400'>
            #{idx + 1}
          </span>
        )}
      </button>
    );
  };

  // Current tab data
  const currentPlaces = activeTab === 'hot' ? places : nearbyPlaces;
  const currentFetching = activeTab === 'hot' ? fetching : nearbyFetching;

  return (
    <div className='flex h-full flex-col'>
      {/* Header: Count + Toggle Buttons */}
      <div className='flex shrink-0 items-center justify-between border-b border-zinc-800 px-3 py-2.5'>
        <span className='text-sm text-zinc-500'>
          {currentFetching ? (
            <Loader2 className='h-3 w-3 animate-spin' />
          ) : (
            <>
              <span className='font-medium text-zinc-300'>
                {currentPlaces.length}
              </span>{' '}
              places
              {activeTab === 'hot' && (
                <span className='ml-1.5 text-xs text-zinc-600'>
                  {isGlobal ? (
                    <span className='inline-flex items-center gap-1'>
                      <Globe className='h-3 w-3' /> Global
                    </span>
                  ) : (
                    'in view'
                  )}
                </span>
              )}
              {activeTab === 'near' && (
                <span className='ml-1.5 text-xs text-zinc-600'>
                  {getNearbySourceLabel(nearbySource)}
                </span>
              )}
            </>
          )}
        </span>
        <div className='flex gap-1'>
          <ToggleChip
            variant='sort'
            size='icon'
            active={activeTab === 'hot'}
            onClick={() => setActiveTab('hot')}
            icon={<Flame className='h-4 w-4' />}
            title='Hot Places'
          />
          <ToggleChip
            variant='sort'
            size='icon'
            active={activeTab === 'near'}
            onClick={() => setActiveTab('near')}
            disabled={!userLocation}
            icon={<Navigation className='h-4 w-4' />}
            title='Near Me'
          />
        </div>
      </div>

      {/* List */}
      <div className='flex-1 overflow-y-auto'>
        {currentFetching ? (
          <div className='flex items-center justify-center py-8'>
            <Loader2 className='h-5 w-5 animate-spin text-zinc-500' />
          </div>
        ) : currentPlaces.length === 0 ? (
          <div className='py-8 text-center'>
            <MapPin className='mx-auto mb-2 h-6 w-6 text-zinc-600' />
            <p className='text-sm text-zinc-500'>
              {activeTab === 'hot'
                ? 'No places in this area'
                : userLocation
                  ? 'No places nearby'
                  : 'Location permission required'}
            </p>
          </div>
        ) : (
          <div>
            {currentPlaces.map((place, idx) => renderPlaceListItem(place, idx))}
          </div>
        )}
      </div>
    </div>
  );
}
