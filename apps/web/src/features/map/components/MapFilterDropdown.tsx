'use client';

/**
 * MapFilterDropdown Component
 *
 * 지도 필터 드롭다운 메뉴
 * - Status (All/Active/Ascended)
 * - Category (콘텐츠 카테고리)
 * - Time period
 * - Tags
 */

import { Filter } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CategoryIcon } from '@/components/ui/category-icon';
import { CATEGORIES as CATEGORY_DEFINITIONS } from '@/constants/categories';

// ============================================
// 타입 정의
// ============================================

export type AscendedFilter = 'all' | 'active' | 'ascended';
export type TimePeriod = 'all' | 'week' | 'month' | 'year';

// 콘텐츠 카테고리 상수 (중앙 카테고리 시스템 기반)
const CATEGORIES = [
  { v: null, l: 'All', icon: 'DotsThree' },
  ...CATEGORY_DEFINITIONS.map((cat) => ({
    v: cat.enumValue,
    l: cat.label,
    icon: cat.icon
  }))
];

const TIME_PERIODS = [
  { v: 'all', l: 'All' },
  { v: 'week', l: 'Week' },
  { v: 'month', l: 'Month' },
  { v: 'year', l: 'Year' }
] as const;

const STATUS_OPTIONS = ['all', 'active', 'ascended'] as const;

export interface MapFilterDropdownProps {
  // 상태
  isOpen: boolean;
  ascendedFilter: AscendedFilter;
  timePeriod: TimePeriod;
  selectedTags: string[];
  selectedCategory: string | null;
  allHashtags: string[];
  resultCount: number;

  // 이벤트 핸들러
  onToggle: () => void;
  onAscendedFilterChange: (filter: AscendedFilter) => void;
  onTimePeriodChange: (period: TimePeriod) => void;
  onTagToggle: (tag: string) => void;
  onCategoryChange: (category: string | null) => void;
  onClear: () => void;

  className?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapFilterDropdown({
  isOpen,
  ascendedFilter,
  timePeriod,
  selectedTags,
  selectedCategory,
  allHashtags,
  resultCount,
  onToggle,
  onAscendedFilterChange,
  onTimePeriodChange,
  onTagToggle,
  onCategoryChange,
  onClear,
  className = ''
}: MapFilterDropdownProps) {
  // 활성화된 필터 개수
  const activeFilterCount =
    selectedTags.length +
    (ascendedFilter !== 'all' ? 1 : 0) +
    (timePeriod !== 'all' ? 1 : 0) +
    (selectedCategory !== null ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={onToggle}
        className={`flex h-10 items-center gap-1.5 rounded-xl px-2.5 backdrop-blur-xl transition-colors sm:gap-2 sm:px-3 ${
          isOpen || hasActiveFilters
            ? 'bg-brand-muted text-brand'
            : 'bg-zinc-900/80 text-zinc-400 hover:text-white'
        }`}
      >
        <Filter className='h-4 w-4' />
        <span className='hidden text-sm sm:inline'>Filter</span>
        {hasActiveFilters && (
          <span className='bg-brand flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white sm:h-5 sm:w-5 sm:text-xs'>
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Filter Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className='absolute top-12 right-0 z-50 w-72 rounded-xl border border-zinc-800 bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-xl'
          >
            {/* Status */}
            <div className='mb-4'>
              <p className='mb-2 text-xs font-medium text-zinc-500'>Status</p>
              <div className='flex gap-1'>
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => onAscendedFilterChange(s)}
                    className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${
                      ascendedFilter === s
                        ? s === 'ascended'
                          ? 'bg-brand-gold-muted text-brand-gold'
                          : s === 'active'
                            ? 'bg-brand-muted text-brand'
                            : 'bg-brand-secondary-muted text-brand-secondary'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {s === 'all'
                      ? 'All'
                      : s === 'active'
                        ? 'Active'
                        : 'Ascended'}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div className='mb-4'>
              <p className='mb-2 text-xs font-medium text-zinc-500'>Category</p>
              <div className='flex flex-wrap gap-1'>
                {CATEGORIES.map(({ v, l, icon }) => (
                  <button
                    key={l}
                    onClick={() => onCategoryChange(v)}
                    className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                      selectedCategory === v
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <CategoryIcon name={icon} size={14} />
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Time */}
            <div className='mb-4'>
              <p className='mb-2 text-xs font-medium text-zinc-500'>Time</p>
              <div className='flex flex-wrap gap-1'>
                {TIME_PERIODS.map(({ v, l }) => (
                  <button
                    key={v}
                    onClick={() => onTimePeriodChange(v)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      timePeriod === v
                        ? 'bg-brand-secondary-muted text-brand-secondary'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className='mb-4'>
              <p className='mb-2 text-xs font-medium text-zinc-500'>Tags</p>
              <div className='flex max-h-28 flex-wrap gap-1 overflow-y-auto'>
                {allHashtags.length > 0 ? (
                  allHashtags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => onTagToggle(tag)}
                      className={`rounded-full px-2 py-1 text-xs transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-brand-muted text-brand'
                          : 'bg-zinc-800 text-zinc-500 hover:text-white'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))
                ) : (
                  <p className='text-xs text-zinc-600'>No tags available</p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className='flex items-center justify-between border-t border-zinc-800 pt-3'>
              <button
                onClick={onClear}
                className='text-xs text-zinc-500 hover:text-white'
              >
                Clear
              </button>
              <span className='text-xs text-zinc-400'>
                {resultCount} results
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
