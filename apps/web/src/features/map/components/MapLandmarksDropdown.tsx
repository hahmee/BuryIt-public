'use client';

/**
 * MapLandmarksDropdown Component
 *
 * 인기 랜드마크 드롭다운 메뉴
 * - 카테고리별 탭
 * - 랜드마크 아이템 리스트
 */

import React from 'react';
import { Landmark } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

// ============================================
// 타입 정의
// ============================================

/** 아이콘은 emoji 문자열 또는 Phosphor 컴포넌트 */
export type IconValue = string | PhosphorIcon;

/** IconValue 렌더링 헬퍼 */
export function renderIconValue(
  icon: IconValue,
  className = 'h-5 w-5 text-zinc-400'
): React.ReactNode {
  if (typeof icon === 'string') {
    return <span>{icon}</span>;
  }
  const IconComponent = icon;
  return <IconComponent className={className} weight='light' />;
}

export interface LandmarkItem {
  id: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
  icon: IconValue;
  tombstoneCount?: number;
  totalRespects?: number;
  types: string[];
  slug?: string | null;
}

export interface LandmarkCategory {
  label: string;
  icon: string;
  items: LandmarkItem[];
}

export interface TrendingHashtag {
  tag: string;
  count: number;
}

export interface SelectedLandmark {
  name: string;
  city: string;
  lat: number;
  lng: number;
  icon: IconValue;
  googlePlaceId?: string;
  // 통계 (API에서 가져온 데이터)
  tombstoneCount?: number;
  totalRespects?: number;
  todayBuriedCount?: number;
  slug?: string;
  trendingHashtags?: TrendingHashtag[];
}

export interface MapLandmarksDropdownProps {
  // 상태
  isOpen: boolean;
  selectedCategory: string;
  categories: Record<string, LandmarkCategory>;

  // 이벤트 핸들러
  onToggle: () => void;
  onCategoryChange: (category: string) => void;
  onLandmarkSelect: (landmark: SelectedLandmark) => void;

  className?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapLandmarksDropdown({
  isOpen,
  selectedCategory,
  categories,
  onToggle,
  onCategoryChange,
  onLandmarkSelect,
  className = ''
}: MapLandmarksDropdownProps) {
  const currentItems = categories[selectedCategory]?.items || [];

  return (
    <div className={`relative hidden sm:block ${className}`}>
      <button
        onClick={onToggle}
        className={`flex h-10 items-center gap-2 rounded-xl px-3 backdrop-blur-xl transition-colors ${
          isOpen
            ? 'bg-amber-500/20 text-amber-400'
            : 'bg-zinc-900/80 text-zinc-400 hover:text-white'
        }`}
      >
        <Landmark className='h-4 w-4' />
        <span className='hidden text-sm lg:inline'>Landmarks</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className='absolute top-12 right-0 z-50 w-80 rounded-xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-2xl backdrop-blur-xl'
          >
            {/* Category tabs */}
            <div className='scrollbar-hide mb-3 flex gap-1 overflow-x-auto pb-1'>
              {Object.entries(categories).map(([key, cat]) => (
                <button
                  key={key}
                  onClick={() => onCategoryChange(key)}
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                    selectedCategory === key
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Landmark items */}
            <div className='max-h-64 overflow-y-auto'>
              <div className='grid grid-cols-2 gap-1'>
                {currentItems.map((l) => (
                  <button
                    key={l.id || l.name}
                    onClick={() =>
                      onLandmarkSelect({
                        name: l.name,
                        city: l.city,
                        lat: l.lat,
                        lng: l.lng,
                        icon: l.icon
                      })
                    }
                    className='flex items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-zinc-800'
                  >
                    {renderIconValue(l.icon)}
                    <div className='min-w-0 flex-1'>
                      <span className='block truncate text-sm text-white'>
                        {l.name}
                      </span>
                      <span className='text-[10px] text-zinc-500'>
                        {l.city}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {currentItems.length === 0 && (
                <p className='py-4 text-center text-xs text-zinc-500'>
                  No landmarks in this category
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
