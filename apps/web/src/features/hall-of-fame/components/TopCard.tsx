'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { Flower2, MessageCircle, Trophy } from 'lucide-react';
import { formatTitle } from '@/lib/utils';
import type { AscendedTombstone } from '../types';

interface TopCardProps {
  tombstone: AscendedTombstone;
  rank: number;
}

const rankColors = {
  1: {
    bg: 'from-amber-500 to-yellow-500',
    text: 'text-amber-900',
    glow: 'shadow-amber-500/50'
  },
  2: {
    bg: 'from-zinc-300 to-zinc-400',
    text: 'text-zinc-800',
    glow: 'shadow-zinc-400/30'
  },
  3: {
    bg: 'from-amber-700 to-amber-800',
    text: 'text-amber-100',
    glow: 'shadow-amber-700/30'
  }
};

export function TopCard({ tombstone, rank }: TopCardProps) {
  const colors = rankColors[rank as keyof typeof rankColors];

  return (
    <Link
      href={`/grave/${tombstone.id}`}
      className='group relative flex h-full flex-col overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-b from-zinc-900 to-zinc-950'
    >
      {/* Rank Badge */}
      <div
        className={`absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${colors.bg} ${colors.glow} shadow-lg`}
      >
        <span className={`text-lg font-bold ${colors.text}`}>{rank}</span>
      </div>

      {/* Glow effect */}
      {rank === 1 && (
        <motion.div
          className='absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent'
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Image or Default Background */}
      <div className='relative h-40'>
        {tombstone.imageUrl ? (
          <>
            <Image
              src={tombstone.imageUrl}
              alt={tombstone.title}
              fill
              className='object-cover opacity-60'
              unoptimized
            />
            <div className='absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent' />
          </>
        ) : (
          <div className='absolute inset-0 bg-gradient-to-br from-amber-900/30 via-zinc-900 to-zinc-950'>
            <div className='absolute inset-0 flex items-center justify-center'>
              <Trophy className='h-12 w-12 text-amber-500/30' />
            </div>
            <div className='absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent' />
          </div>
        )}
      </div>

      {/* Content */}
      <div className='relative flex flex-1 flex-col p-4'>
        <h3 className='mb-1 line-clamp-2 text-lg font-bold break-words text-white transition-colors group-hover:text-amber-400'>
          {formatTitle(tombstone.title)}
        </h3>
        <p className='mb-3 text-xs text-zinc-500'>
          by {tombstone.anonymousName}
        </p>

        {/* Overcome Story Preview */}
        {tombstone.ascensionStory && (
          <p className='mb-3 line-clamp-2 text-sm break-words text-amber-200/70'>
            &ldquo;{tombstone.ascensionStory}&rdquo;
          </p>
        )}

        {/* Stats */}
        <div className='mt-auto flex items-center gap-4'>
          <div className='flex items-center gap-1'>
            <Flower2 className='h-4 w-4 text-pink-400' />
            <span className='text-sm font-medium text-white'>
              {tombstone.respectCount?.toLocaleString() ?? 0}
            </span>
          </div>
          <div className='flex items-center gap-1 text-zinc-500'>
            <MessageCircle className='h-4 w-4' />
            <span className='text-sm'>{tombstone.commentCount ?? 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
