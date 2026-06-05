'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { Flower2, MessageCircle } from 'lucide-react';
import { StarIcon } from '@/components/icons';
import type { GraveyardTombstone, TombstonesByYear } from '../types';
import { formatTitle } from '@/lib/utils';

interface GraveyardGridProps {
  tombstonesByYear: TombstonesByYear;
  years: number[];
  onSelect: (tombstone: GraveyardTombstone) => void;
}

export function GraveyardGrid({
  tombstonesByYear,
  years,
  onSelect
}: GraveyardGridProps) {
  return (
    <div className='space-y-12'>
      {years.map((year) => (
        <div key={year}>
          {/* Year Label */}
          <div className='mb-6 flex items-center gap-3'>
            <span className='rounded-full bg-zinc-800/50 px-4 py-1 text-sm font-bold text-zinc-400'>
              {year}
            </span>
            <div className='h-px flex-1 bg-gradient-to-r from-zinc-800/50 to-transparent' />
          </div>

          {/* Tombstone Grid */}
          <div className='grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4'>
            {tombstonesByYear[year].map((tombstone, index) => (
              <motion.div
                key={tombstone.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className='group flex cursor-pointer flex-col'
                onClick={() => onSelect(tombstone)}
              >
                {/* Tombstone/Star area - fixed height */}
                <div className='relative flex h-[175px] items-center justify-center'>
                  {tombstone.isAscended ? (
                    <div className='relative mx-auto transition-transform duration-300 group-hover:scale-105'>
                      <StarIcon size='8xl' />
                    </div>
                  ) : (
                    <div className='relative transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105'>
                      <Image
                        src='/assets/grave_icons/tomb.png'
                        alt='Tombstone'
                        width={80}
                        height={80}
                        className='drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]'
                      />
                    </div>
                  )}
                </div>

                {/* Info below */}
                <div className='flex flex-col items-center text-center'>
                  <div className='flex h-[40px] w-full items-start justify-center px-1'>
                    <h3
                      className={`line-clamp-2 text-sm leading-tight font-medium break-words ${
                        tombstone.isAscended ? 'text-white/90' : 'text-zinc-300'
                      }`}
                    >
                      {formatTitle(tombstone.title)}
                    </h3>
                  </div>

                  <p className='text-xs text-zinc-600'>
                    {tombstone.isAscended ? 'Ascended' : null}{' '}
                    {new Date(
                      tombstone.isAscended
                        ? (tombstone.ascendedAt ?? tombstone.deathDate)
                        : tombstone.deathDate
                    ).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>

                  <div className='mt-2 flex items-center gap-3'>
                    <span className='flex items-center gap-1 text-xs text-pink-400/80'>
                      <Flower2 className='h-3.5 w-3.5' />
                      {tombstone.respectCount}
                    </span>
                    <span className='flex items-center gap-1 text-xs text-zinc-500'>
                      <MessageCircle className='h-3.5 w-3.5' />
                      {tombstone.commentCount}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
