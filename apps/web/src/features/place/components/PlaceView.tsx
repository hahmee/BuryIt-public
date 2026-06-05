'use client';

import { Button } from '@/components/ui/button';
import {
  CategoryStack,
  type CategoryKey
} from '@/components/ui/category-stack';
import { ENUM_TO_ID } from '@/constants/categories';
import type { TombstoneCategory } from '@/gql/graphql';
import { getPlaceIcon } from '@/lib/googlePlaces';
import { useLocationStore } from '@/stores';
import { Fire, Ghost, NavigationArrow, Skull } from '@phosphor-icons/react';
import { ChevronRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useNearbyPlaces } from '../hooks/useNearbyPlaces';
import { usePopularPOIs, type PopularPOI } from '../hooks/usePopularPOIs';

// TombstoneCategory를 CategoryKey로 변환
function categoryToKey(category: TombstoneCategory): CategoryKey {
  return (ENUM_TO_ID[category] || 'other') as CategoryKey;
}

// 카테고리별 묘비 수 집계
function aggregateCategories(
  tombstones: Array<{ node: { category?: TombstoneCategory | null } }>
): Array<{ key: CategoryKey; count: number }> {
  const counts: Partial<Record<CategoryKey, number>> = {};

  tombstones.forEach(({ node }) => {
    if (node.category) {
      const key = categoryToKey(node.category);
      counts[key] = (counts[key] || 0) + 1;
    }
  });

  return Object.entries(counts)
    .map(([key, count]) => ({ key: key as CategoryKey, count: count! }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 2); // 상위 2개만
}

interface PlaceViewProps {
  initialPlaces?: PopularPOI[];
}

export function PlaceView({ initialPlaces }: PlaceViewProps) {
  const router = useRouter();
  const [searchQuery, _setSearchQuery] = useState('');

  // Location Store (전역 위치 상태)
  const {
    userLocation,
    isLoading: isLoadingLocation,
    hasPermission: hasLocationPermission,
    fetchLocation,
    checkPermission
  } = useLocationStore();

  // userCoords 형식으로 변환 (기존 API 호환)
  const userCoords = userLocation
    ? { lat: userLocation.lat, lng: userLocation.lng }
    : null;

  // Hot Places 데이터 (백엔드) - SSR initialData로 중복 fetch 방지
  const { places, fetching: fetchingHot } = usePopularPOIs({
    limit: 10,
    initialData: initialPlaces
  });

  const isLoading = fetchingHot && places.length === 0;

  // Near Me 데이터 (백엔드)
  const { places: nearbyPlaces, fetching: fetchingNearby } = useNearbyPlaces({
    coords: userCoords,
    radiusKm: 10,
    limit: 6
  });

  // 위치 권한 확인 (마운트 시 1회)
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  // 위치 권한 요청
  const handleRequestLocation = () => {
    fetchLocation();
  };

  // 검색 필터링 (클라이언트)
  const filteredPlaces = useMemo(() => {
    if (!searchQuery.trim()) return places;
    const query = searchQuery.toLowerCase();
    return places.filter(
      (place) =>
        place.name.toLowerCase().includes(query) ||
        place.city?.toLowerCase().includes(query) ||
        place.country?.toLowerCase().includes(query)
    );
  }, [places, searchQuery]);

  return (
    <div className='min-h-screen overflow-x-hidden bg-[#0a0a0a]'>
      {/* Near Me - 가로 스크롤 */}
      <div className='border-b border-zinc-800/50 bg-zinc-900/30'>
        <div className='mx-auto max-w-2xl px-3 py-3 sm:px-4'>
          <div className='mb-2 flex items-center justify-between'>
            <h2 className='flex items-center gap-1.5 text-sm font-medium text-white'>
              <NavigationArrow
                className='h-4 w-4 text-cyan-400'
                weight='fill'
              />
              Near Me
            </h2>
            {hasLocationPermission && (
              <Link
                href='/map'
                className='text-xs text-cyan-400 transition-colors hover:text-cyan-300'
              >
                Map →
              </Link>
            )}
          </div>

          {hasLocationPermission ? (
            fetchingNearby ? (
              <div className='flex items-center justify-center py-4'>
                <Loader2 className='h-5 w-5 animate-spin text-zinc-500' />
              </div>
            ) : nearbyPlaces.length > 0 ? (
              <div className='scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1'>
                {nearbyPlaces.map((place) => (
                  <Link
                    key={place.id}
                    href={`/place/${place.slug}`}
                    className='flex h-10 shrink-0 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-4 transition-all hover:border-cyan-500/30 hover:bg-zinc-800 active:scale-[0.97] active:bg-zinc-700 sm:h-auto sm:py-2'
                  >
                    <span className='text-base'>📍</span>
                    <span className='max-w-28 truncate text-sm font-medium text-white'>
                      {place.name}
                    </span>
                    <span className='text-xs font-semibold text-orange-400'>
                      +{place.totalRespects}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className='py-3 text-center text-sm text-zinc-500'>
                No places found nearby. Try the map view!
              </p>
            )
          ) : (
            <Button
              variant='outline-dark'
              onClick={handleRequestLocation}
              disabled={isLoadingLocation}
              className='w-full border-dashed transition-all hover:border-cyan-500/30 hover:text-cyan-400 active:scale-[0.98]'
            >
              {isLoadingLocation ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <>
                  <Ghost className='h-4 w-4' weight='light' />
                  Enable location to discover nearby graves
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Hot Places */}
      <div className='mx-auto max-w-2xl px-3 py-4 sm:px-4'>
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='flex items-center gap-2 text-base font-semibold text-white'>
            <Fire className='h-4 w-4 text-orange-400' weight='fill' />
            Hot Places
          </h2>
          <span className='text-xs text-zinc-500'>Global</span>
        </div>

        {isLoading ? (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='h-6 w-6 animate-spin text-zinc-500' />
          </div>
        ) : filteredPlaces.length === 0 ? (
          <p className='py-12 text-center text-sm text-zinc-500'>
            {searchQuery ? 'No places match your search.' : 'No places found.'}
          </p>
        ) : (
          <div className='space-y-2'>
            {filteredPlaces.map((place, index) => {
              const categories = aggregateCategories(place.tombstones.edges);
              const stories = place.tombstones.edges.slice(0, 3);
              const hashtags = place.trendingHashtags.slice(0, 3);

              return (
                <Link
                  key={place.id}
                  href={`/place/${place.slug}`}
                  className='group block transition-transform active:scale-[0.98]'
                >
                  <div
                    className={`rounded-xl border p-3 transition-all ${
                      index === 0
                        ? 'border-orange-500/30 bg-gradient-to-r from-orange-500/10 via-zinc-900 to-zinc-900'
                        : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 active:bg-zinc-800/50'
                    }`}
                  >
                    {/* Top row: Rank, Icon, Name, Location, Stats */}
                    <div className='flex items-center gap-3'>
                      {/* Rank */}
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          index === 0
                            ? 'bg-orange-500/20 text-orange-400'
                            : index === 1
                              ? 'bg-zinc-700 text-zinc-300'
                              : index === 2
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {index === 0 ? (
                          <Fire className='h-3.5 w-3.5' weight='fill' />
                        ) : (
                          index + 1
                        )}
                      </div>

                      {/* Icon */}
                      {(() => {
                        const IconComponent = getPlaceIcon(
                          place.primaryType || undefined
                        );
                        return (
                          <IconComponent
                            className='h-5 w-5 text-zinc-400'
                            weight='light'
                          />
                        );
                      })()}

                      {/* Name & Location */}
                      <div className='min-w-0 flex-1'>
                        <h3 className='truncate text-sm font-medium text-white group-hover:text-orange-300'>
                          {place.name}
                        </h3>
                        <span className='truncate text-xs text-zinc-600'>
                          {[place.city, place.country]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </div>

                      {/* Stats */}
                      <div className='shrink-0 text-right'>
                        <div className='flex items-center gap-1 text-orange-400'>
                          <span className='text-sm font-bold'>
                            +{place.totalRespects}
                          </span>
                        </div>
                        <p className='flex items-center gap-0.5 text-[10px] text-zinc-500'>
                          {place.tombstoneCount >= 1000
                            ? `${(place.tombstoneCount / 1000).toFixed(1)}K`
                            : place.tombstoneCount}
                          <Skull size={12} weight='fill' />
                        </p>
                      </div>

                      <ChevronRight className='h-4 w-4 shrink-0 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400' />
                    </div>

                    {/* Categories & Hashtags */}
                    {(categories.length > 0 || hashtags.length > 0) && (
                      <div className='mt-2 flex flex-wrap items-center gap-2 pl-10 sm:mt-3 sm:gap-4'>
                        {categories.length > 0 && (
                          <CategoryStack categories={categories} size='sm' />
                        )}
                        {/* 해시태그 */}
                        {hashtags.length > 0 && (
                          <div className='flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-zinc-600'>
                            {hashtags.map((h) => (
                              <span
                                key={h.tag}
                                className='hover:text-brand-secondary truncate'
                              >
                                #{h.tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Top Stories */}
                    {stories.length > 0 && (
                      <div className='mt-2 space-y-1 pl-10'>
                        {stories.map(({ node: story }) => (
                          <p
                            key={story.id}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              router.push(`/grave/${story.id}`);
                            }}
                            className='cursor-pointer truncate text-xs text-zinc-500 transition-colors hover:text-white'
                          >
                            &ldquo;{story.story}&rdquo;
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
