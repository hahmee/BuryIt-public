'use client';

import { Clock, Fire, Heart, TrendUp } from '@phosphor-icons/react';
import { Search, X } from 'lucide-react';
import type { CountryFilter, SortOption } from '../types';
import { countryToLabel } from '../utils/converters';

interface FeedFiltersProps {
  selectedCountry: CountryFilter;
  selectedHashtag: string | null;
  searchQuery: string | null;
  sortBy: SortOption;
  onCountryClear: () => void;
  onHashtagClear: () => void;
  onSearchClear: () => void;
  onSortChange: (sort: SortOption) => void;
}

const SORT_OPTIONS: Array<{
  key: SortOption;
  label: string;
  shortLabel: string;
  icon: typeof Fire;
}> = [
  { key: 'hot', label: 'Hot', shortLabel: 'Hot', icon: Fire },
  { key: 'rising', label: 'Rising', shortLabel: 'Rise', icon: TrendUp },
  { key: 'new', label: 'Latest', shortLabel: 'New', icon: Clock },
  { key: 'top', label: 'Top', shortLabel: 'Top', icon: Heart }
];

export function FeedFilters({
  selectedCountry,
  selectedHashtag,
  searchQuery,
  sortBy,
  onCountryClear,
  onHashtagClear,
  onSearchClear,
  onSortChange
}: FeedFiltersProps) {
  const hasFilters =
    selectedCountry !== 'all' || selectedHashtag || searchQuery;

  return (
    <div className='sticky top-14 z-30 border-b border-zinc-800/50 bg-[#0a0a0a]/95 backdrop-blur-xl'>
      {/* 모바일: 정렬 탭 우선, 필터는 아래 */}
      <div className='mx-auto max-w-3xl'>
        {/* Sort Tabs - 모바일에서도 레이블 표시 */}
        <div className='flex items-center justify-center px-3 py-2'>
          <div className='flex w-full max-w-md gap-1 rounded-xl bg-zinc-800/50 p-1'>
            {SORT_OPTIONS.map(({ key, label, shortLabel, icon: Icon }) => {
              const isActive = sortBy === key;
              return (
                <button
                  key={key}
                  onClick={() => onSortChange(key)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                    isActive
                      ? 'bg-zinc-700 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Icon
                    className='h-4 w-4'
                    weight={isActive ? 'fill' : 'regular'}
                  />
                  {/* 모바일: 짧은 레이블, 데스크탑: 전체 레이블 */}
                  <span className='sm:hidden'>{shortLabel}</span>
                  <span className='hidden sm:inline'>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Filters - 있을 때만 표시 */}
        {hasFilters && (
          <div className='flex items-center gap-2 border-t border-zinc-800/30 px-4 py-2'>
            <span className='text-xs text-zinc-600'>Filters:</span>
            <div className='flex flex-1 flex-wrap items-center gap-2'>
              {searchQuery && (
                <button
                  onClick={onSearchClear}
                  className='flex items-center gap-1.5 rounded-full bg-violet-500/20 py-1 pr-2 pl-2.5 text-xs font-medium text-violet-300 transition-colors hover:bg-violet-500/30'
                >
                  <Search className='h-3 w-3' />
                  <span className='max-w-24 truncate'>{searchQuery}</span>
                  <X className='h-3 w-3' />
                </button>
              )}
              {selectedCountry !== 'all' && (
                <button
                  onClick={onCountryClear}
                  className='flex items-center gap-1.5 rounded-full bg-zinc-700/50 py-1 pr-2 pl-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-700'
                >
                  <span>{countryToLabel(selectedCountry)}</span>
                  <X className='h-3 w-3' />
                </button>
              )}
              {selectedHashtag && (
                <button
                  onClick={onHashtagClear}
                  className='flex items-center gap-1.5 rounded-full bg-cyan-500/20 py-1 pr-2 pl-2.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/30'
                >
                  <span>#{selectedHashtag}</span>
                  <X className='h-3 w-3' />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
