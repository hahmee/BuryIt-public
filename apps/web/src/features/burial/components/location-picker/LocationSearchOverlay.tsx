/**
 * LocationSearchOverlay Component
 *
 * 지도 위 검색 오버레이 컴포넌트
 * Single Responsibility: 검색 입력/결과/인기장소 UI만 담당
 */

'use client';

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Crosshair,
  MapPin,
  Loader2,
  MousePointerClick
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { PlacePrediction } from '@/lib/googlePlaces';
import {
  POPULAR_PLACES,
  type PopularPlace
} from '../../constants/locationConstants';

interface NearbyPlace extends PopularPlace {
  distance: number;
}

interface LocationSearchOverlayProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchResults: PlacePrediction[];
  isSearching: boolean;
  isFocused: boolean;
  onFocusChange: (focused: boolean) => void;
  nearbyPlaces: NearbyPlace[];
  userLocation: { lat: number; lng: number } | null;
  isLoadingCurrentLocation: boolean;
  onGetCurrentLocation: () => void;
  onSelectSearchResult: (result: PlacePrediction) => void;
  onSelectPopularPlace: (place: PopularPlace) => void;
}

export function LocationSearchOverlay({
  searchQuery,
  onSearchChange,
  searchResults,
  isSearching,
  isFocused,
  onFocusChange,
  nearbyPlaces,
  userLocation,
  isLoadingCurrentLocation,
  onGetCurrentLocation,
  onSelectSearchResult,
  onSelectPopularPlace
}: LocationSearchOverlayProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        onFocusChange(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onFocusChange]);

  const showDropdown = isFocused && (searchQuery.trim() || !searchQuery);

  return (
    <div className='absolute top-3 right-3 left-3' ref={dropdownRef}>
      <div className='flex gap-2'>
        <div className='relative flex-1'>
          <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400' />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => onFocusChange(true)}
            placeholder='Search or pick a landmark...'
            className='border-zinc-700/80 bg-zinc-900/95 pl-10 text-white shadow-lg backdrop-blur-sm placeholder:text-zinc-500'
          />
        </div>
        <Button
          type='button'
          variant='icon-ghost'
          onClick={onGetCurrentLocation}
          disabled={isLoadingCurrentLocation}
          className='h-auto rounded-lg border border-zinc-700/80 bg-zinc-900/95 px-3 py-2 shadow-lg backdrop-blur-sm'
        >
          {isLoadingCurrentLocation ? (
            <Loader2 className='h-4 w-4 animate-spin' />
          ) : (
            <Crosshair className='h-4 w-4' />
          )}
        </Button>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className='mt-2 max-h-44 overflow-y-auto rounded-lg border border-zinc-700/80 bg-zinc-900/95 p-2 shadow-xl backdrop-blur-sm'
          >
            {/* Search Results */}
            {searchQuery.trim() ? (
              <SearchResults
                isSearching={isSearching}
                results={searchResults}
                onSelect={onSelectSearchResult}
              />
            ) : (
              <PopularPlacesDropdown
                nearbyPlaces={nearbyPlaces}
                userLocation={userLocation}
                isLoadingCurrentLocation={isLoadingCurrentLocation}
                onGetCurrentLocation={onGetCurrentLocation}
                onSelectPlace={onSelectPopularPlace}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 검색 결과 서브 컴포넌트
function SearchResults({
  isSearching,
  results,
  onSelect
}: {
  isSearching: boolean;
  results: PlacePrediction[];
  onSelect: (result: PlacePrediction) => void;
}) {
  if (isSearching) {
    return (
      <div className='flex items-center justify-center py-4'>
        <Loader2 className='h-4 w-4 animate-spin text-zinc-400' />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <p className='py-4 text-center text-sm text-zinc-500'>No results found</p>
    );
  }

  return (
    <div className='max-h-48 overflow-y-auto'>
      {results.map((result) => (
        <Button
          key={result.placeId}
          type='button'
          variant='ghost'
          onClick={() => onSelect(result)}
          className='h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800'
        >
          <MapPin className='h-4 w-4 shrink-0 text-zinc-500' />
          <div className='min-w-0 flex-1 text-left'>
            <p className='truncate text-sm'>{result.mainText}</p>
            {result.secondaryText && (
              <p className='truncate text-xs text-zinc-500'>
                {result.secondaryText}
              </p>
            )}
          </div>
        </Button>
      ))}
    </div>
  );
}

// 인기 장소 드롭다운 서브 컴포넌트
function PopularPlacesDropdown({
  nearbyPlaces,
  userLocation,
  isLoadingCurrentLocation,
  onGetCurrentLocation,
  onSelectPlace
}: {
  nearbyPlaces: NearbyPlace[];
  userLocation: { lat: number; lng: number } | null;
  isLoadingCurrentLocation: boolean;
  onGetCurrentLocation: () => void;
  onSelectPlace: (place: PopularPlace) => void;
}) {
  return (
    <div className='space-y-3'>
      {/* Hint */}
      <div className='rounded-lg bg-zinc-800/50 px-3 py-2'>
        <p className='flex items-center gap-2 text-xs text-zinc-400'>
          <MousePointerClick className='text-brand-secondary h-3.5 w-3.5' />
          <span>Click map or drag marker to pick any spot</span>
        </p>
      </div>

      {/* Popular */}
      <div>
        <p className='mb-2 flex items-center gap-1.5 px-2 text-xs font-medium text-zinc-400'>
          <span>🔥</span>
          <span>Popular</span>
        </p>
        <div className='space-y-0.5'>
          {POPULAR_PLACES.slice(0, 4).map((loc) => (
            <Button
              key={loc.name}
              type='button'
              variant='ghost'
              onClick={() => onSelectPlace(loc)}
              className='h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800'
            >
              <span className='text-base'>{loc.icon}</span>
              <div className='min-w-0 flex-1 text-left'>
                <p className='truncate text-sm'>{loc.name}</p>
              </div>
              <span className='text-xs text-zinc-500'>{loc.displayCity}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Near me */}
      <div>
        <p className='mb-2 flex items-center gap-1.5 px-2 text-xs font-medium text-zinc-400'>
          <span>📍</span>
          <span>Near me</span>
        </p>
        {nearbyPlaces.length > 0 ? (
          <div className='space-y-0.5'>
            {nearbyPlaces.map((loc) => (
              <Button
                key={loc.name}
                type='button'
                variant='ghost'
                onClick={() => onSelectPlace(loc)}
                className='h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800'
              >
                <span className='text-base'>{loc.icon}</span>
                <div className='min-w-0 flex-1 text-left'>
                  <p className='truncate text-sm'>{loc.name}</p>
                </div>
                <span className='text-xs text-zinc-500'>
                  {loc.distance.toFixed(1)}km
                </span>
              </Button>
            ))}
          </div>
        ) : userLocation ? (
          <p className='px-3 py-2 text-xs text-zinc-500'>
            No popular places nearby
          </p>
        ) : (
          <Button
            type='button'
            variant='ghost'
            onClick={onGetCurrentLocation}
            disabled={isLoadingCurrentLocation}
            className='h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800'
          >
            {isLoadingCurrentLocation ? (
              <Loader2 className='text-brand-secondary h-4 w-4 animate-spin' />
            ) : (
              <Crosshair className='text-brand-secondary h-4 w-4' />
            )}
            <span>Enable location</span>
          </Button>
        )}
      </div>
    </div>
  );
}
