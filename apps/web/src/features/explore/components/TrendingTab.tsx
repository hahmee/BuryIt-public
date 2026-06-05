'use client';

import Link from 'next/link';
import { Hash, Flame } from 'lucide-react';
import type { HashtagItem } from '../types';

interface TrendingTabProps {
  hashtags: HashtagItem[];
  fetching: boolean;
}

export function TrendingTab({ hashtags, fetching }: TrendingTabProps) {
  if (fetching) {
    return (
      <div className='space-y-1'>
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className='h-16 animate-pulse rounded-xl bg-zinc-800/50'
          />
        ))}
      </div>
    );
  }

  if (hashtags.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className='space-y-1'>
      {hashtags.map((item, index) => (
        <Link
          key={item.tag}
          href={`/?tag=${item.tag}`}
          className='flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-zinc-800/30'
        >
          <span className='w-6 text-center text-sm text-zinc-600'>
            {index + 1}
          </span>
          <div className='flex-1'>
            <p className='font-medium text-white'>#{item.tag}</p>
            <p className='text-xs text-zinc-600'>{item.count} burials</p>
          </div>
          {index < 3 && <Flame className='h-4 w-4 text-orange-500' />}
        </Link>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className='rounded-lg border border-zinc-800/50 bg-zinc-900/30 px-4 py-8 text-center'>
      <Hash className='mx-auto h-12 w-12 text-zinc-700' />
      <p className='mt-4 text-zinc-500'>No trending hashtags yet</p>
      <p className='mt-1 text-sm text-zinc-600'>
        Be the first to bury something with a hashtag!
      </p>
    </div>
  );
}
