'use client';

import { Skull, Sparkle, Flower } from '@phosphor-icons/react';
import type { GraveyardStats } from '../types';

interface GraveyardHeaderProps {
  stats: GraveyardStats;
}

export function GraveyardHeader({ stats }: GraveyardHeaderProps) {
  return (
    <header className='relative border-b border-zinc-800/30'>
      <div className='mx-auto max-w-4xl px-4 py-6 sm:py-8'>
        {/* Title */}
        <div className='mb-4 sm:mb-6'>
          <h1 className='text-xl font-bold text-white sm:text-2xl'>
            My Graveyard
          </h1>
          <p className='text-sm text-zinc-500'>Everything you&apos;ve buried</p>
        </div>

        {/* Stats Section - 모바일 최적화 */}
        <div className='flex items-center justify-between gap-2 rounded-xl border border-zinc-800/50 bg-zinc-900/30 p-3 sm:justify-start sm:gap-6 sm:p-4'>
          <div className='text-center'>
            <span className='flex items-center justify-center gap-1 text-xl font-bold text-zinc-300 sm:text-2xl'>
              <Skull className='h-4 w-4 sm:h-5 sm:w-5' weight='fill' />
              {stats.active}
            </span>
            <span className='text-[10px] text-zinc-500 sm:text-xs'>Buried</span>
          </div>
          <div className='h-8 w-px bg-zinc-800' />
          <div className='text-center'>
            <span className='flex items-center justify-center gap-1 text-xl font-bold text-amber-400 sm:text-2xl'>
              <Sparkle className='h-4 w-4 sm:h-5 sm:w-5' weight='fill' />
              {stats.ascended}
            </span>
            <span className='text-[10px] text-zinc-500 sm:text-xs'>
              Ascended
            </span>
          </div>
          <div className='h-8 w-px bg-zinc-800' />
          <div className='text-center'>
            <span className='flex items-center justify-center gap-1 text-xl font-bold text-pink-400 sm:text-2xl'>
              <Flower className='h-4 w-4 sm:h-5 sm:w-5' weight='fill' />
              {stats.totalRespects}
            </span>
            <span className='text-[10px] text-zinc-500 sm:text-xs'>
              Respects
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
