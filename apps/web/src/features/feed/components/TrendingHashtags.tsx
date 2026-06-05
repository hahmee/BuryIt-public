'use client';

import { TrendingUp } from 'lucide-react';
import { ToggleChip } from '@/components/ui/chip';
import { useTrendingHashtags } from '../hooks/useTrendingHashtags';

interface TrendingHashtagsProps {
  selectedHashtag: string | null;
  onHashtagSelect: (hashtag: string) => void;
}

export function TrendingHashtags({
  selectedHashtag,
  onHashtagSelect
}: TrendingHashtagsProps) {
  const { hashtags, fetching } = useTrendingHashtags();

  // 데이터 없으면 표시 안 함
  if (!fetching && hashtags.length === 0) {
    return null;
  }

  return (
    <div className='border-b border-zinc-800/50 px-4 py-3'>
      <div className='flex items-center gap-2 text-xs text-zinc-500'>
        <TrendingUp className='h-3.5 w-3.5' />
        <span>Trending</span>
      </div>

      <div className='mt-2 flex flex-wrap gap-2'>
        {fetching
          ? Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className='h-6 w-16 animate-pulse rounded-full bg-zinc-800'
              />
            ))
          : hashtags.map((item, index) => (
              <ToggleChip
                key={item.tag}
                variant='hashtag'
                size='sm'
                active={selectedHashtag === item.tag}
                onClick={() => onHashtagSelect(item.tag)}
                className='group'
              >
                <span className='text-zinc-600 group-hover:text-zinc-500'>
                  {index + 1}.
                </span>
                <span>#{item.tag}</span>
                <span className='text-zinc-600'>({item.count})</span>
              </ToggleChip>
            ))}
      </div>
    </div>
  );
}
