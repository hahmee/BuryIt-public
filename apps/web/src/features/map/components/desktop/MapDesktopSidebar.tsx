'use client';

/**
 * MapDesktopSidebar Component
 *
 * 데스크탑 지도 페이지의 왼쪽 사이드바
 * Single Responsibility: 목록/필터 UI만 담당
 */

import {
  Flame,
  Clock,
  Heart,
  Globe,
  Loader2,
  Skull,
  Building2
} from 'lucide-react';
import { Chip, ToggleChip } from '@/components/ui/chip';
import { CompactTombstoneCard } from '../TombstoneCard';
import { PlacesTab, type PlaceClickData } from '../PlacesTab';
import type { Tombstone } from '@/gql/graphql';
import type { MapBounds } from '../../types';

// ============================================
// Types
// ============================================

export type SortType = 'hot' | 'new' | 'respect';
export type MainTabType = 'graves' | 'places';

export interface MapDesktopSidebarProps {
  // UI State
  isCollapsed: boolean;
  mainTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;

  // Graves Tab
  tombstones: Tombstone[];
  totalCount: number;
  fetching: boolean;
  fetchingMore: boolean;
  selectedId: string | null;
  onTombstoneSelect: (id: string | null, flyTo?: boolean) => void;
  loadMoreRef: (node: HTMLDivElement | null) => void;

  // Sort & Filter
  activeSort: SortType;
  onSortChange: (sort: SortType) => void;
  hashtag: string | null;
  onHashtagClear: () => void;

  // Places Tab
  bounds: MapBounds | null;
  userLocation: { lat: number; lng: number } | null;
  onPlaceClick: (data: PlaceClickData) => void;
}

// ============================================
// Component
// ============================================

export function MapDesktopSidebar({
  isCollapsed,
  mainTab,
  onTabChange,
  tombstones,
  totalCount,
  fetching,
  fetchingMore,
  selectedId,
  onTombstoneSelect,
  loadMoreRef,
  activeSort,
  onSortChange,
  hashtag,
  onHashtagClear,
  bounds,
  userLocation,
  onPlaceClick
}: MapDesktopSidebarProps) {
  return (
    <div
      className={`flex shrink-0 flex-col border-r border-zinc-800 bg-zinc-900 transition-all duration-300 ${
        isCollapsed ? 'w-0 overflow-hidden' : 'w-96'
      }`}
    >
      {/* Header: Tabs + Sort */}
      <div className='shrink-0 border-b border-zinc-800'>
        {/* Tabs */}
        <div className='flex'>
          <button
            onClick={() => onTabChange('graves')}
            className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              mainTab === 'graves'
                ? 'border-brand-secondary text-brand-secondary border-b-2'
                : 'text-zinc-500 hover:text-white'
            }`}
          >
            <Skull className='h-4 w-4' />
            Graves
          </button>
          <button
            onClick={() => onTabChange('places')}
            className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
              mainTab === 'places'
                ? 'border-brand text-brand border-b-2'
                : 'text-zinc-500 hover:text-white'
            }`}
          >
            <Building2 className='h-4 w-4' />
            Places
          </button>
        </div>

        {/* Sort + Count (Graves only) */}
        {mainTab === 'graves' && (
          <div className='flex items-center justify-between px-3 py-2.5'>
            <span className='text-sm text-zinc-500'>
              {fetching ? (
                <Loader2 className='h-3 w-3 animate-spin' />
              ) : (
                <>
                  <span className='font-medium text-zinc-300'>
                    {totalCount}
                  </span>{' '}
                  graves
                </>
              )}
            </span>
            <div className='flex gap-1'>
              {[
                { key: 'hot' as SortType, icon: Flame },
                { key: 'new' as SortType, icon: Clock },
                { key: 'respect' as SortType, icon: Heart }
              ].map((opt) => (
                <ToggleChip
                  key={opt.key}
                  variant='sort'
                  size='icon'
                  active={activeSort === opt.key}
                  onClick={() => onSortChange(opt.key)}
                  icon={<opt.icon className='h-4 w-4' />}
                  title={opt.key}
                />
              ))}
            </div>
          </div>
        )}

        {/* Active filters - hashtag only */}
        {mainTab === 'graves' && hashtag && (
          <div className='flex flex-wrap gap-2 border-t border-zinc-800/50 px-3 py-2.5'>
            <Chip variant='hashtag' size='sm' onRemove={onHashtagClear}>
              #{hashtag}
            </Chip>
          </div>
        )}
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto'>
        {mainTab === 'graves' ? (
          <GravesList
            tombstones={tombstones}
            fetching={fetching}
            fetchingMore={fetchingMore}
            selectedId={selectedId}
            onSelect={onTombstoneSelect}
            loadMoreRef={loadMoreRef}
          />
        ) : (
          <PlacesTab
            bounds={bounds}
            userLocation={userLocation}
            onPlaceClick={onPlaceClick}
          />
        )}
      </div>
    </div>
  );
}

// ============================================
// Sub-components
// ============================================

interface GravesListProps {
  tombstones: Tombstone[];
  fetching: boolean;
  fetchingMore: boolean;
  selectedId: string | null;
  onSelect: (id: string | null, flyTo?: boolean) => void;
  loadMoreRef: (node: HTMLDivElement | null) => void;
}

function GravesList({
  tombstones,
  fetching,
  fetchingMore,
  selectedId,
  onSelect,
  loadMoreRef
}: GravesListProps) {
  if (fetching && tombstones.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-8'>
        <Loader2 className='h-6 w-6 animate-spin text-zinc-600' />
      </div>
    );
  }

  if (tombstones.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-8 text-center'>
        <Globe className='mb-2 h-6 w-6 text-zinc-600' />
        <p className='text-xs text-zinc-500'>No graves</p>
      </div>
    );
  }

  return (
    <div>
      {tombstones.map((tombstone, index) => (
        <div
          key={tombstone.id}
          ref={index === tombstones.length - 1 ? loadMoreRef : undefined}
        >
          <CompactTombstoneCard
            tombstone={tombstone}
            isSelected={selectedId === tombstone.id}
            onClick={() =>
              onSelect(selectedId === tombstone.id ? null : tombstone.id, true)
            }
          />
        </div>
      ))}
      {fetchingMore && (
        <div className='flex justify-center py-3'>
          <Loader2 className='h-4 w-4 animate-spin text-zinc-600' />
        </div>
      )}
    </div>
  );
}
