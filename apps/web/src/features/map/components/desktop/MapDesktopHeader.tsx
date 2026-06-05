'use client';

/**
 * MapDesktopHeader Component
 *
 * 데스크탑 지도 페이지의 헤더
 * Single Responsibility: 헤더 UI만 담당
 */

import Link from 'next/link';
import { Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/common/Logo';
import { MapSearchBar } from '../MapSearchBar';
import type { PlacePrediction } from '@/lib/googlePlaces';
import type { HashtagResult } from '../../hooks/useMapSearch';

// ============================================
// Types
// ============================================

export interface MapDesktopHeaderProps {
  // Search
  searchQuery: string;
  searchResults: PlacePrediction[];
  hashtagResults: HashtagResult[];
  isSearching: boolean;
  showSearchResults: boolean;
  popularHashtags: HashtagResult[];
  userLocation: { lat: number; lng: number } | null;
  onSearchChange: (query: string) => void;
  onSearchResultClick: (result: PlacePrediction) => void;
  onHashtagClick: (tag: string) => void;
  onSearchFocus: () => void;
  onSearchBlur: () => void;
}

// ============================================
// Component
// ============================================

export function MapDesktopHeader({
  searchQuery,
  searchResults,
  hashtagResults,
  isSearching,
  showSearchResults,
  popularHashtags,
  userLocation,
  onSearchChange,
  onSearchResultClick,
  onHashtagClick,
  onSearchFocus,
  onSearchBlur
}: MapDesktopHeaderProps) {
  return (
    <header className='relative z-30 flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4'>
      {/* Left: Logo */}
      <Logo
        size={28}
        textSize='lg'
        className='transition-opacity hover:opacity-80'
      />

      {/* Center: Search */}
      <div className='mx-8 flex max-w-xl flex-1 gap-2'>
        <MapSearchBar
          searchQuery={searchQuery}
          searchResults={searchResults}
          hashtagResults={hashtagResults}
          isSearching={isSearching}
          showSearchResults={showSearchResults}
          popularHashtags={popularHashtags}
          userLocation={userLocation}
          onSearchChange={onSearchChange}
          onSearchResultClick={onSearchResultClick}
          onHashtagClick={onHashtagClick}
          onFocus={onSearchFocus}
          onBlur={onSearchBlur}
          className='flex-1'
        />
      </div>

      {/* Right: Actions */}
      <div className='flex items-center gap-2'>
        {/* View Mode Toggle - Coming Soon */}
        <button
          onClick={() =>
            toast('Coming Soon!', {
              description: 'Ascended stars will be available soon ✨'
            })
          }
          className='flex items-center gap-1.5 rounded-full bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-400 transition-all hover:bg-zinc-700 hover:text-zinc-300'
        >
          <Sparkles className='h-4 w-4' />
          <span>Ascended</span>
          <span className='rounded-full bg-zinc-700 px-1.5 py-0.5 text-xs text-zinc-500'>
            Soon
          </span>
        </button>

        {/* Bury CTA */}
        <Link
          href='/bury'
          className='bg-brand hover:bg-brand/80 flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white transition-colors'
        >
          <Plus className='h-4 w-4' />
          <span>Bury</span>
        </Link>
      </div>
    </header>
  );
}
