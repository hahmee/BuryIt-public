'use client';

/**
 * MobileMapHeader
 *
 * 모바일 지도 상단 헤더 — 뒤로가기 / 검색바 (탭 시 검색 드로어 열림) /
 * 해시태그 필터 클리어 / Bury 진입 버튼. iOS safe-area 보정 포함.
 *
 * 모든 동작은 부모 (`MobileMapLayout`) 가 주입하는 콜백으로 위임 — SRP.
 */

import Link from 'next/link';
import { Plus } from 'lucide-react';
import {
  CaretLeft,
  MagnifyingGlass,
  X
} from '@phosphor-icons/react';

export interface MobileMapHeaderProps {
  hashtag: string | null;
  onOpenSearch: () => void;
  onClearHashtag: () => void;
}

export function MobileMapHeader({
  hashtag,
  onOpenSearch,
  onClearHashtag
}: MobileMapHeaderProps) {
  return (
    <div
      className='absolute inset-x-0 top-0 z-30 flex items-center gap-2 px-3 py-3'
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}
    >
      {/* 뒤로가기 */}
      <Link
        href='/'
        className='flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg transition-all active:scale-95'
        aria-label='Back'
      >
        <CaretLeft className='h-5 w-5' weight='bold' />
      </Link>

      {/* 검색바 (탭하면 검색 드로어 열림) */}
      <button
        type='button'
        onClick={onOpenSearch}
        className='flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-4 shadow-lg transition-all active:scale-[0.98]'
        aria-label='Open search'
      >
        <MagnifyingGlass
          className='h-4 w-4 shrink-0 text-zinc-400'
          weight='bold'
        />
        <span className='truncate text-sm text-zinc-500'>
          {hashtag ? `#${hashtag}` : 'Search places or #hashtags'}
        </span>
      </button>

      {/* 해시태그 클리어 버튼 */}
      {hashtag && (
        <button
          type='button'
          onClick={(e) => {
            e.stopPropagation();
            onClearHashtag();
          }}
          className='flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-white shadow-lg transition-all active:scale-95'
          aria-label='Clear hashtag filter'
        >
          <X className='h-5 w-5' weight='bold' />
        </button>
      )}

      {/* Bury 버튼 */}
      <Link
        href='/bury'
        className='bg-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-all active:scale-95'
        aria-label='Bury'
      >
        <Plus className='h-5 w-5' />
      </Link>
    </div>
  );
}
