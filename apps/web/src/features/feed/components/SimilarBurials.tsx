'use client';

import Link from 'next/link';
import { Users, Flower2 } from 'lucide-react';
import { formatTitle } from '@/lib/utils';
import { useSimilarBurials } from '../hooks/useSimilarBurials';

interface SimilarBurialsProps {
  tombstoneId: string;
}

export function SimilarBurials({ tombstoneId }: SimilarBurialsProps) {
  const { tombstones, fetching } = useSimilarBurials(tombstoneId);

  // 로딩 중이거나 비슷한 묘비 없으면 표시 안 함
  if (fetching || tombstones.length === 0) {
    return null;
  }

  return (
    <aside className='mb-6 space-y-3'>
      {/* Header */}
      <div className='flex items-center gap-2 px-1'>
        <Users className='h-4 w-4 text-violet-400' />
        <h2 className='text-sm font-semibold text-white'>Similar Burials</h2>
        <span className='rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-300'>
          {tombstones.length}
        </span>
      </div>

      {/* Items */}
      <div className='space-y-2'>
        {tombstones.map((tombstone) => (
          <Link
            key={tombstone.id}
            href={`/grave/${tombstone.id}`}
            className='group block rounded-lg border border-violet-500/20 bg-violet-500/5 p-3 transition-colors hover:border-violet-500/40 hover:bg-violet-500/10'
          >
            <div className='min-w-0'>
              <p className='line-clamp-1 text-sm font-medium text-white'>
                {formatTitle(tombstone.title)}
              </p>
              <p className='line-clamp-2 text-xs text-white/40'>
                {tombstone.story}
              </p>
              <div className='mt-1.5 flex items-center gap-3'>
                <span className='text-xs text-violet-300'>
                  {Math.round(tombstone.similarity * 100)}% similar
                </span>
                {tombstone.respectCount !== undefined &&
                  tombstone.respectCount > 0 && (
                    <span className='flex items-center gap-1 text-xs text-white/40'>
                      <Flower2 className='h-3 w-3' />
                      {tombstone.respectCount}
                    </span>
                  )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </aside>
  );
}
