'use client';

/**
 * MobilePlacesList
 *
 * 모바일 Map 페이지용 장소 리스트
 * - Hot Places (뷰포트 기반)
 * - Near Me (사용자 위치 기반)
 * - Graves 탭과 일관된 UI
 */

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, ExternalLink } from 'lucide-react';
import {
  Fire,
  NavigationArrow,
  Globe,
  MapPinArea,
  Skull,
  Sparkle,
  Flower
} from '@phosphor-icons/react';
import {
  usePlacesInViewport,
  useNearbyPlaces,
  getPlaceIcon,
  getNearbySourceLabel,
  type PlaceInViewport
} from '@/features/map/hooks/usePlacesInViewport';
import type { Bounds } from '../MapView';

// ============================================
// 타입 정의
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
}

export interface MobilePlacesListProps {
  bounds: Bounds | null;
  userLocation: { lat: number; lng: number; country?: string } | null;
  onPlaceClick: (data: PlaceClickData) => void;
}

// ============================================
// 컴포넌트
// ============================================

export function MobilePlacesList({
  bounds,
  userLocation,
  onPlaceClick
}: MobilePlacesListProps) {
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

  const currentPlaces = activeTab === 'hot' ? places : nearbyPlaces;
  const currentFetching = activeTab === 'hot' ? fetching : nearbyFetching;

  // Place 아이템 렌더링
  const renderPlaceItem = (place: PlaceInViewport, idx: number) => {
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
            googlePlaceId: place.googlePlaceId ?? undefined
          })
        }
        className='flex w-full items-start gap-2 border-b border-zinc-800/50 px-4 py-3 text-left transition-all duration-150 active:scale-[0.98] active:bg-zinc-800/50'
      >
        {/* Icon - 심플하게 */}
        <div className='flex h-7 w-7 shrink-0 items-center justify-center'>
          <IconComponent className='h-4 w-4 text-zinc-500' weight='regular' />
        </div>

        {/* Content */}
        <div className='min-w-0 flex-1'>
          <h4 className='line-clamp-1 text-base font-medium text-white'>
            {place.name}
          </h4>
          <p className='mt-0.5 truncate text-sm text-zinc-500'>
            {place.city || place.country || ''}
          </p>
          <div className='mt-1 flex items-center gap-3 text-sm'>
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

        {/* Rank + Link */}
        <div className='flex shrink-0 items-center gap-2'>
          {idx < 3 && (
            <span className='rounded-full bg-orange-500/20 px-2 py-0.5 text-sm font-medium text-orange-400'>
              #{idx + 1}
            </span>
          )}
          {place.slug && (
            <Link
              href={`/place/${place.slug}`}
              onClick={(e) => e.stopPropagation()}
              className='flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400 transition-all active:scale-95 active:bg-cyan-500/30'
            >
              <ExternalLink className='h-5 w-5' />
            </Link>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className='flex h-full flex-col'>
      {/* 헤더: 탭 전환 + 카운트 */}
      <div className='shrink-0 border-b border-zinc-700 bg-zinc-800'>
        {/* 정렬 탭 */}
        <div className='flex gap-1 px-4 pt-2 pb-2'>
          <button
            onClick={() => setActiveTab('hot')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-base font-medium transition-all duration-200 active:scale-[0.97] ${
              activeTab === 'hot'
                ? 'bg-zinc-700/80 text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Fire
              className='h-4 w-4'
              weight={activeTab === 'hot' ? 'fill' : 'regular'}
            />
            Hot Places
          </button>
          <button
            onClick={() => setActiveTab('near')}
            disabled={!userLocation}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-base font-medium transition-all duration-200 active:scale-[0.97] ${
              activeTab === 'near'
                ? 'bg-zinc-700/80 text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-300'
            } ${!userLocation ? 'cursor-not-allowed opacity-40' : ''}`}
          >
            <NavigationArrow
              className='h-4 w-4'
              weight={activeTab === 'near' ? 'fill' : 'regular'}
            />
            Near Me
          </button>
        </div>

        {/* 카운트 + 소스 레이블 */}
        <div className='flex items-center justify-between px-4 pb-2'>
          <div className='flex items-center gap-2 text-sm text-zinc-500'>
            {activeTab === 'hot' &&
              (isGlobal ? (
                <span className='flex items-center gap-1 text-cyan-400'>
                  <Globe className='h-4 w-4' weight='fill' />
                  Global
                </span>
              ) : (
                <span className='text-zinc-500'>In current view</span>
              ))}
            {activeTab === 'near' && (
              <span className='text-zinc-500'>
                {getNearbySourceLabel(nearbySource)}
              </span>
            )}
          </div>
          <div className='text-sm text-zinc-500'>
            {currentFetching ? (
              <Loader2 className='h-3 w-3 animate-spin' />
            ) : (
              <>
                <span className='font-semibold text-zinc-300'>
                  {currentPlaces.length}
                </span>{' '}
                <span className='text-zinc-500'>places</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 리스트 */}
      <div
        className='flex-1 overflow-y-auto overscroll-contain'
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {currentFetching ? (
          <div className='flex flex-col items-center justify-center py-16'>
            <div className='relative'>
              <MapPinArea className='h-12 w-12 text-zinc-700' weight='thin' />
              <Loader2 className='absolute -right-1 -bottom-1 h-5 w-5 animate-spin text-cyan-400' />
            </div>
            <p className='mt-3 text-base text-zinc-500'>Finding places...</p>
          </div>
        ) : currentPlaces.length === 0 ? (
          <div className='flex flex-col items-center justify-center px-8 py-16 text-center'>
            <div className='flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800/50'>
              <MapPinArea className='h-8 w-8 text-zinc-600' weight='thin' />
            </div>
            <p className='mt-4 text-base font-medium text-zinc-400'>
              {activeTab === 'hot' ? 'No places found' : 'No places nearby'}
            </p>
            <p className='mt-1 text-sm text-zinc-600'>
              {activeTab === 'hot'
                ? 'Try zooming out or exploring elsewhere.'
                : userLocation
                  ? 'No burial sites near your location.'
                  : 'Enable location to see nearby places.'}
            </p>
          </div>
        ) : (
          <div className='divide-y divide-zinc-800/30'>
            {currentPlaces.map((place, idx) => renderPlaceItem(place, idx))}
          </div>
        )}
      </div>
    </div>
  );
}
