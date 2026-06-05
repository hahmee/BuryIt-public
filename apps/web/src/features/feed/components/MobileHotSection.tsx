'use client';

/**
 * MobileHotSection
 *
 * 모바일 메인 페이지용 트렌딩 태그 섹션
 * - Rising Tags만 표시 (단순화)
 */

import { TrendUp } from '@phosphor-icons/react';
import Link from 'next/link';
import { useTrendingHashtags } from '../hooks/useTrendingHashtags';

const MOBILE_DISPLAY_LIMIT = 8;

export function MobileHotSection() {
  const { hashtags, fetching } = useTrendingHashtags({
    displayLimit: MOBILE_DISPLAY_LIMIT
  });

  // 로딩 중이거나 데이터가 없으면 표시 안 함
  if (fetching || hashtags.length === 0) {
    return null;
  }

  return (
    <div className='border-b border-zinc-800/30 px-4 py-3'>
      <div className='mb-2 flex items-center gap-2'>
        <TrendUp className='h-4 w-4 text-violet-400' weight='fill' />
        <h2 className='text-sm font-semibold text-white'>Trending</h2>
      </div>
      <div className='scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1'>
        {hashtags.map((hashtag) => (
          <Link
            key={hashtag.tag}
            href={`/?tag=${hashtag.tag}`}
            className='flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-800/80 px-3 py-1.5 text-sm transition-all active:scale-[0.97] active:bg-zinc-700'
          >
            <span className='text-violet-400'>#</span>
            <span className='font-medium text-white'>{hashtag.tag}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
