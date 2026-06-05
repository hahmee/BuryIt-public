'use client';

import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Sparkles, Flower2, MessageCircle, Rocket } from 'lucide-react';
import { TombIcon, StarIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import type { GraveyardTombstone } from '../types';
import { formatTitle } from '@/lib/utils';

interface GraveyardModalProps {
  tombstone: GraveyardTombstone | null;
  onClose: () => void;
  onAscend: (tombstone: GraveyardTombstone) => void;
}

export function GraveyardModal({
  tombstone,
  onClose,
  onAscend
}: GraveyardModalProps) {
  if (!tombstone) return null;

  return (
    <AnimatePresence>
      <motion.div
        className='fixed inset-0 z-50 flex items-center justify-center p-4'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className='absolute inset-0 bg-black/80 backdrop-blur-sm'
          onClick={onClose}
        />

        {/* Content */}
        <motion.div
          className={`relative max-h-[90vh] w-full max-w-md overflow-hidden rounded-2xl border ${
            tombstone.isAscended
              ? 'border-amber-500/30 bg-gradient-to-b from-amber-950/50 to-zinc-950'
              : 'border-zinc-800 bg-zinc-950'
          }`}
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className='absolute top-4 right-4 z-20 rounded-full bg-zinc-900/80 p-1.5 text-zinc-400 backdrop-blur transition-colors hover:bg-zinc-800 hover:text-white'
          >
            <X className='h-5 w-5' />
          </button>

          {/* Scrollable content */}
          <div className='max-h-[90vh] overflow-y-auto'>
            {/* Image */}
            {tombstone.imageUrl && (
              <div className='relative h-48 w-full'>
                <Image
                  src={tombstone.imageUrl}
                  alt={tombstone.title}
                  fill
                  className='object-cover'
                  unoptimized
                />
                <div className='absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent' />
              </div>
            )}

            {/* Header with tombstone icon */}
            <div
              className={`relative flex items-center gap-4 px-6 ${
                tombstone.imageUrl ? '-mt-12' : 'pt-6'
              }`}
            >
              <div className='relative w-20 flex-shrink-0'>
                {tombstone.isAscended ? (
                  <StarIcon size='7xl' />
                ) : (
                  <TombIcon size='7xl' className='drop-shadow-xl' />
                )}
              </div>

              <div className='min-w-0 flex-1 pt-4'>
                {tombstone.isAscended && (
                  <div className='mb-1 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-2 py-0.5'>
                    <Sparkles className='h-3 w-3 text-amber-400' />
                    <span className='text-[10px] font-medium text-amber-400'>
                      ASCENDED
                    </span>
                  </div>
                )}
                <h2
                  className={`text-base leading-tight font-bold break-words sm:text-lg ${
                    tombstone.isAscended ? 'text-amber-100' : 'text-white'
                  }`}
                >
                  {formatTitle(tombstone.title)}
                </h2>
                <p className='text-xs text-zinc-500'>
                  {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className='space-y-4 p-6'>
              {/* Story */}
              <div
                className={`rounded-xl p-4 ${
                  tombstone.isAscended ? 'bg-amber-500/10' : 'bg-zinc-800/50'
                }`}
              >
                <p
                  className={`text-sm leading-relaxed break-words ${
                    tombstone.isAscended ? 'text-amber-200/80' : 'text-zinc-300'
                  }`}
                >
                  {tombstone.story}
                </p>
              </div>

              {/* Ascension Story & Image */}
              {tombstone.isAscended &&
                (tombstone.ascensionStory || tombstone.ascensionImageUrl) && (
                  <div className='rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4'>
                    {tombstone.ascensionStory && (
                      <>
                        <p className='mb-2 text-xs font-medium text-amber-400'>
                          How I Overcame:
                        </p>
                        <p className='text-sm leading-relaxed break-words text-amber-200/90'>
                          &ldquo;{tombstone.ascensionStory}&rdquo;
                        </p>
                      </>
                    )}
                    {tombstone.ascensionImageUrl && (
                      <div
                        className={`overflow-hidden rounded-lg ${tombstone.ascensionStory ? 'mt-3' : ''}`}
                      >
                        <Image
                          src={tombstone.ascensionImageUrl}
                          alt='Ascension'
                          width={400}
                          height={300}
                          className='max-h-[200px] w-full object-contain'
                          unoptimized
                        />
                      </div>
                    )}
                  </div>
                )}

              {/* Tags */}
              <div className='flex flex-wrap gap-2'>
                {tombstone.hashtags?.map((tag) => (
                  <Chip
                    key={tag}
                    variant={tombstone.isAscended ? 'amber' : 'default'}
                    size='sm'
                  >
                    #{tag}
                  </Chip>
                ))}
              </div>

              {/* Stats */}
              <div className='flex items-center gap-6 border-t border-zinc-800 pt-4'>
                <div className='flex items-center gap-1.5'>
                  <Flower2 className='h-4 w-4 text-pink-400' />
                  <span className='text-sm font-medium text-white'>
                    {tombstone.respectCount}
                  </span>
                  <span className='text-xs text-zinc-500'>respects</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <MessageCircle className='h-4 w-4 text-zinc-500' />
                  <span className='text-sm font-medium text-white'>
                    {tombstone.commentCount}
                  </span>
                  <span className='text-xs text-zinc-500'>comments</span>
                </div>
              </div>

              {/* Actions */}
              <div className='flex gap-3'>
                <Button
                  asChild
                  variant='outline-dark'
                  size='pill-sm'
                  className={`flex-1 rounded-xl ${
                    tombstone.isAscended
                      ? 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10'
                      : ''
                  }`}
                >
                  <Link href={`/grave/${tombstone.id}`}>View Details</Link>
                </Button>
                {!tombstone.isAscended && (
                  <Button
                    onClick={() => onAscend(tombstone)}
                    variant='primary'
                    size='pill-sm'
                    className='flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg hover:shadow-amber-500/25'
                  >
                    <Rocket className='h-4 w-4' />
                    Ascend
                  </Button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
