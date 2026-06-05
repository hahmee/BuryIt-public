'use client';

/**
 * MobileHotSlider
 *
 * 모바일 Map 페이지 상단에 표시되는 Hot 섹션
 * - 수평 스크롤 카드 (인기 묘비)
 * - 반투명 배경으로 지도 위에 오버레이
 * - MobileHotSection 기반으로 맵 페이지에 맞게 최적화
 */

import { Fire, Flower } from '@phosphor-icons/react';
import { BURIAL_STYLES } from '@/features/burial/types/burial-styles';
import { getBurialStyleId } from '@/features/burial/utils/converters';
import { TombIcon } from '@/components/icons/TombIcon';
import type { Tombstone } from '@/gql/graphql';
import { formatTitle } from '@/lib/utils';

// ============================================
// 타입 정의
// ============================================

export interface MobileHotSliderProps {
  tombstones: Tombstone[];
  fetching?: boolean;
  onSelectTombstone?: (id: string) => void;
}

// ============================================
// 컴포넌트
// ============================================

export function MobileHotSlider({
  tombstones,
  fetching = false,
  onSelectTombstone
}: MobileHotSliderProps) {
  // 상위 5개만 표시
  const hotTombstones = tombstones.slice(0, 5);

  // 로딩 중이거나 데이터가 없으면 표시 안 함
  if (!fetching && hotTombstones.length === 0) {
    return null;
  }

  return (
    <div className='pointer-events-auto'>
      {/* 헤더 */}
      <div className='mb-2 flex items-center gap-2 px-4'>
        <div className='flex items-center gap-1.5 rounded-full bg-zinc-900/80 px-3 py-1.5 backdrop-blur-md'>
          <Fire className='h-4 w-4 text-orange-500' weight='fill' />
          <span className='text-xs font-semibold text-white'>
            Hot Right Now
          </span>
        </div>
      </div>

      {/* 수평 스크롤 카드 */}
      <div className='scrollbar-none flex gap-2.5 overflow-x-auto px-4 pb-2'>
        {fetching
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className='h-20 w-40 shrink-0 animate-pulse rounded-xl bg-zinc-800/60'
              />
            ))
          : hotTombstones.map((tombstone, idx) => {
              const styleId = getBurialStyleId(tombstone.burialStyle);
              const style = BURIAL_STYLES.find((s) => s.id === styleId);

              return (
                <button
                  key={tombstone.id}
                  onClick={() => onSelectTombstone?.(tombstone.id)}
                  className='group relative flex h-20 w-40 shrink-0 flex-col overflow-hidden rounded-xl border border-zinc-700/50 bg-zinc-900/90 p-2.5 text-left backdrop-blur-md transition-all active:scale-[0.97] active:bg-zinc-800/90'
                >
                  {/* Rank badge */}
                  {idx < 3 && (
                    <span className='absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-tr-xl rounded-bl-lg bg-gradient-to-br from-orange-500 to-orange-600 text-[10px] font-bold text-white shadow-sm'>
                      {idx + 1}
                    </span>
                  )}

                  <div className='flex items-start gap-2'>
                    <span className='shrink-0 text-lg'>
                      {style?.emoji || <TombIcon size='md' />}
                    </span>
                    <p className='line-clamp-2 flex-1 text-xs leading-tight font-medium text-white'>
                      {formatTitle(tombstone.title)}
                    </p>
                  </div>

                  <div className='mt-auto flex items-center gap-1.5 text-[10px]'>
                    <Flower className='h-3 w-3 text-pink-400' weight='fill' />
                    <span className='font-medium text-pink-400'>
                      {tombstone.respectCount ?? 0}
                    </span>
                    <span className='text-zinc-600'>·</span>
                    <span className='truncate text-zinc-500'>
                      {tombstone.anonymousName || 'Anonymous'}
                    </span>
                  </div>
                </button>
              );
            })}
      </div>
    </div>
  );
}
