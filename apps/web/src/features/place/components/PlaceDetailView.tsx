'use client';

import { FeedList } from '@/features/feed/components/FeedList';
import { CategoryStack } from '@/components/ui/category-stack';
import { Button } from '@/components/ui/button';
import { ToggleChip } from '@/components/ui/chip';
import { getPlaceIcon } from '@/lib/googlePlaces';
import type { Place, TrendingHashtag } from '@/gql/graphql';
import {
  ArrowLeft,
  Clock,
  Filter,
  Flame,
  Flower2,
  MapPin,
  Plus,
  Share2,
  Skull,
  TrendingUp
} from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import Map, { Marker, type MapRef } from 'react-map-gl/mapbox';
import { PLACE_TYPES } from '../constants/placeTypes';
import { usePlaceDetail, type PlaceDetailSort } from '../hooks/usePlaceDetail';
import { aggregateCategories } from '../utils/categoryAggregation';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

const SORT_OPTIONS: {
  key: PlaceDetailSort;
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: 'hot', label: 'Hot', icon: <Flame className='h-4 w-4' /> },
  { key: 'new', label: 'New', icon: <Clock className='h-4 w-4' /> },
  { key: 'top', label: 'Mourned', icon: <Flower2 className='h-4 w-4' /> }
];

export interface PlaceDetailData {
  place: Place;
}

interface PlaceDetailViewProps {
  slug: string;
  /** @deprecated Hydration 사용 시 불필요. 호환성을 위해 유지 */
  initialData?: PlaceDetailData;
}

export function PlaceDetailView({ slug, initialData }: PlaceDetailViewProps) {
  const [sortBy, setSortBy] = useState<PlaceDetailSort>('hot');
  const mapRef = useRef<MapRef>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const {
    place: fetchedPlace,
    tombstones,
    hasNextPage,
    fetching,
    isLoading,
    nearbyPlaces
  } = usePlaceDetail({ slug, sort: sortBy });

  // 캐시 데이터 우선, 없으면 SSR 초기 데이터 사용 (하위 호환성)
  const place = fetchedPlace ?? initialData?.place ?? null;

  const fetchMore = () => {};

  if (isLoading || !place) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
      </div>
    );
  }

  const trendingHashtags = (place.trendingHashtags as TrendingHashtag[]) || [];
  const todayCount = place.todayBuriedCount || 0;
  const placeType = place.primaryType || '';
  const categoryStats = aggregateCategories(tombstones);

  return (
    <div className='overflow-x-hidden'>
      {/* Hero Map Section - Shorter on mobile */}
      <div className='relative h-[28vh] min-h-[220px] w-full sm:h-[35vh] sm:min-h-[280px] md:h-[40vh] md:min-h-[320px]'>
        <Map
          ref={mapRef}
          initialViewState={{
            longitude: place.longitude,
            latitude: place.latitude,
            zoom: 15,
            pitch: 45
          }}
          mapboxAccessToken={MAPBOX_TOKEN}
          mapStyle='mapbox://styles/mapbox/dark-v11'
          style={{ width: '100%', height: '100%' }}
          interactive={false}
        >
          <Marker
            longitude={place.longitude}
            latitude={place.latitude}
            anchor='center'
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className='relative'
            >
              <div className='absolute -inset-4 animate-ping rounded-full bg-red-500/20 sm:-inset-6' />
              <div className='absolute -inset-3 rounded-full bg-red-500/10 sm:-inset-4' />
              <div className='relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-red-500 bg-zinc-900 shadow-2xl shadow-red-500/40 sm:h-16 sm:w-16'>
                <MapPin className='h-5 w-5 text-red-500 sm:h-6 sm:w-6' />
              </div>
            </motion.div>
          </Marker>
        </Map>

        {/* Gradient Overlays */}
        <div className='pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent' />
        <div className='pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-transparent to-transparent' />

        {/* Top Navigation */}
        <div className='absolute top-0 right-0 left-0 z-10 flex items-center justify-between p-3 sm:p-4'>
          <Link
            href='/place'
            className='flex h-10 items-center gap-1.5 rounded-full bg-zinc-900/80 px-3 text-xs text-white backdrop-blur-sm transition-colors hover:bg-zinc-800 sm:h-auto sm:gap-2 sm:px-4 sm:py-2 sm:text-sm'
          >
            <ArrowLeft className='h-3.5 w-3.5 sm:h-4 sm:w-4' />
            <span>Places</span>
          </Link>
          <div className='flex items-center gap-2'>
            <Button
              variant='icon-ghost'
              size='icon'
              className='rounded-full bg-zinc-900/80 text-white backdrop-blur-sm hover:bg-zinc-800'
            >
              <Share2 className='h-4 w-4' />
            </Button>
          </div>
        </div>

        {/* Bottom Overlay - Place Info */}
        <div className='absolute right-0 bottom-0 left-0 z-10 px-3 pt-2 pb-3 sm:p-4 sm:pb-5'>
          <div className='mx-auto max-w-4xl'>
            {/* Place Header - Compact on mobile */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='mb-2 sm:mb-3 md:mb-4'
            >
              <div className='flex items-center gap-2 sm:gap-2.5 md:gap-3'>
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-900/90 backdrop-blur-sm sm:h-11 sm:w-11 sm:rounded-xl md:h-14 md:w-14 md:rounded-2xl'>
                  <MapPin className='h-4 w-4 text-red-400 sm:h-5 sm:w-5 md:h-7 md:w-7' />
                </div>
                <div className='min-w-0 flex-1'>
                  {PLACE_TYPES[placeType] &&
                    (() => {
                      const PlaceIcon = PLACE_TYPES[placeType].icon;
                      return (
                        <span
                          className={`mb-0.5 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium sm:px-2 md:mb-1 md:text-xs ${PLACE_TYPES[placeType].color}`}
                        >
                          <PlaceIcon
                            className='h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-3.5 md:w-3.5'
                            weight='light'
                          />
                          {PLACE_TYPES[placeType].label}
                        </span>
                      );
                    })()}
                  <h1 className='truncate text-base font-bold text-white sm:text-lg md:text-3xl'>
                    {place.name}
                  </h1>
                  <p className='flex items-center gap-1 text-[11px] text-zinc-400 sm:text-xs md:gap-1.5 md:text-sm'>
                    <MapPin className='h-2.5 w-2.5 sm:h-3 sm:w-3 md:h-3.5 md:w-3.5' />
                    {place.city}
                    {place.country ? `, ${place.country}` : ''}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Stats Row - Flex wrap on mobile to avoid overflow clipping badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className='mb-2 flex flex-wrap items-center gap-1.5 text-[11px] sm:mb-3 sm:gap-2 sm:text-xs md:mb-4 md:gap-3 md:text-sm'
            >
              <div className='flex shrink-0 items-center gap-1 rounded-full bg-zinc-900/80 px-2 py-1 backdrop-blur-sm sm:px-2.5 md:gap-1.5 md:px-3 md:py-1.5'>
                <Skull className='h-3 w-3 text-zinc-400 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4' />
                <span className='font-semibold text-white'>
                  {place.tombstoneCount.toLocaleString()}
                </span>
                <span className='text-zinc-500'>buried</span>
              </div>
              <div className='flex shrink-0 items-center gap-1 rounded-full bg-zinc-900/80 px-2 py-1 backdrop-blur-sm sm:px-2.5 md:gap-1.5 md:px-3 md:py-1.5'>
                <Flower2 className='h-3 w-3 text-pink-400 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4' />
                <span className='font-semibold text-pink-400'>
                  {place.totalRespects.toLocaleString()}
                </span>
                <span className='text-zinc-500'>respects</span>
              </div>
              {todayCount > 0 && (
                <div className='flex shrink-0 items-center gap-1 rounded-full bg-green-500/10 px-2 py-1 backdrop-blur-sm sm:px-2.5 md:gap-1.5 md:px-3 md:py-1.5'>
                  <TrendingUp className='h-3 w-3 text-green-400 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4' />
                  <span className='font-semibold text-green-400'>
                    +{todayCount}
                  </span>
                  <span className='text-green-400/70'>today</span>
                </div>
              )}
              {categoryStats.length > 0 && (
                <div className='shrink-0'>
                  <CategoryStack categories={categoryStats} size='sm' />
                </div>
              )}
            </motion.div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                asChild
                variant='primary'
                size='pill-sm'
                className='w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25 hover:from-purple-500 hover:to-pink-500 hover:shadow-purple-500/40 sm:w-auto'
              >
                <Link
                  href={`/bury?placeId=${encodeURIComponent(place.googlePlaceId)}&placeName=${encodeURIComponent(place.name)}&lat=${place.latitude}&lng=${place.longitude}&location=${encodeURIComponent(place.address || place.name)}`}
                >
                  <Plus className='h-4 w-4' />
                  <span>Bury Here</span>
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div
        ref={contentRef}
        className='mx-auto max-w-4xl px-0 py-4 sm:px-4 sm:py-6'
      >
        {/* Description & Hashtags */}
        {trendingHashtags.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='mx-3 mb-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 sm:mx-0 sm:mb-6 sm:p-4'
          >
            {place.address && (
              <p className='mb-4 text-sm leading-relaxed break-words text-zinc-400'>
                {place.address}
              </p>
            )}

            <div>
              <h3 className='mb-3 flex items-center gap-2 text-xs font-medium text-zinc-500'>
                <TrendingUp className='h-3.5 w-3.5 text-purple-400' />
                Trending at this place
              </h3>
              <div className='flex flex-wrap gap-2'>
                {trendingHashtags.map((hashtag, i) => (
                  <Link
                    key={i}
                    href={`/?tag=${hashtag.tag}`}
                    className={`group flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all hover:scale-105 ${
                      i === 0
                        ? 'bg-gradient-to-r from-rose-500/25 to-pink-500/25 text-rose-300 ring-1 ring-rose-500/40'
                        : i === 1
                          ? 'from-brand/25 text-brand ring-brand/40 bg-gradient-to-r to-purple-500/25 ring-1'
                          : i === 2
                            ? 'from-brand-secondary/25 text-brand-secondary ring-brand-secondary/40 bg-gradient-to-r to-teal-500/25 ring-1'
                            : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50'
                    }`}
                  >
                    <span className='font-medium'>#{hashtag.tag}</span>
                    <span className='opacity-50'>·</span>
                    <span className='tabular-nums opacity-70'>
                      {hashtag.count}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Nearby Places - Horizontal Scroll */}
        {nearbyPlaces.length > 0 && (
          <div className='mb-4 sm:mb-6'>
            <h3 className='mb-3 flex items-center gap-2 px-3 text-xs font-medium text-zinc-500 sm:px-0'>
              <MapPin className='text-brand-secondary h-3.5 w-3.5' />
              Nearby Places
            </h3>
            <div className='scrollbar-none flex gap-2 overflow-x-auto px-3 pb-1 sm:px-0'>
              {nearbyPlaces.map((nearby: Place) => (
                <Link
                  key={nearby.slug}
                  href={`/place/${nearby.slug}`}
                  className='hover:border-brand-secondary/30 flex h-10 shrink-0 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 transition-all hover:bg-zinc-800 sm:h-auto sm:py-1.5'
                >
                  {(() => {
                    const NearbyIcon = getPlaceIcon(nearby.primaryType || '');
                    return (
                      <NearbyIcon
                        className='h-4 w-4 text-zinc-400'
                        weight='light'
                      />
                    );
                  })()}
                  <span className='max-w-32 truncate text-sm text-white'>
                    {nearby.name}
                  </span>
                  <span className='text-xs text-pink-400'>
                    {nearby.totalRespects || 0} 🌸
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Sort Bar - Compact on mobile */}
        <div className='mb-3 flex items-center justify-between gap-2 px-3 sm:mb-4 sm:px-0'>
          <div className='scrollbar-none flex items-center gap-1 overflow-x-auto rounded-xl bg-zinc-900 p-1'>
            {SORT_OPTIONS.map((option) => (
              <ToggleChip
                key={option.key}
                variant='sort'
                size='sm'
                active={sortBy === option.key}
                onClick={() => setSortBy(option.key)}
                icon={option.icon}
                className='shrink-0 text-xs md:text-sm'
              >
                {option.label}
              </ToggleChip>
            ))}
          </div>
          <Button
            variant='icon-ghost'
            size='sm'
            className='shrink-0 gap-2 rounded-xl'
          >
            <Filter className='h-4 w-4' />
            <span className='hidden sm:inline'>Filter</span>
          </Button>
        </div>

        {/* Tombstones List */}
        {tombstones.length === 0 ? (
          <div className='mx-3 rounded-xl border border-zinc-800 bg-zinc-900/50 py-16 text-center sm:mx-0'>
            <Skull className='mx-auto mb-4 h-12 w-12 text-zinc-600' />
            <h3 className='mb-2 text-lg font-medium text-white'>
              No burials yet
            </h3>
            <p className='mb-6 text-sm text-zinc-500'>
              Be the first to bury something at this location
            </p>
            <Link
              href={`/bury?placeId=${encodeURIComponent(place.googlePlaceId)}&placeName=${encodeURIComponent(place.name)}&lat=${place.latitude}&lng=${place.longitude}`}
              className='inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-medium text-white'
            >
              <Plus className='h-4 w-4' />
              Bury Something
            </Link>
          </div>
        ) : (
          <FeedList
            tombstones={tombstones}
            basePath='/grave'
            hasNextPage={hasNextPage}
            fetchingMore={fetching}
            onLoadMore={fetchMore}
          />
        )}
      </div>
    </div>
  );
}
