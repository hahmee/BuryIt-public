'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'motion/react';
import { Flower2, MessageCircle, Share2 } from 'lucide-react';
import ReportButton from './ReportButton';

// Lazy load ShareSheet (모달이므로 초기 로드 불필요)
const ShareSheet = dynamic(
  () => import('@/components/share').then((mod) => mod.ShareSheet),
  { ssr: false }
);
import type { Tombstone } from '@/gql/graphql';

interface FeedDetailActionsProps {
  tombstone: Tombstone;
  localRespects: number;
  hasRespected: boolean;
  isRespecting: boolean;
  commentCount: number;
  onRespect: () => Promise<void>;
  /** Compact mode for sidebar/narrow containers */
  compact?: boolean;
}

export function FeedDetailActions({
  tombstone,
  localRespects,
  hasRespected,
  isRespecting,
  commentCount,
  onRespect,
  compact = false
}: FeedDetailActionsProps) {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div
      className={`flex items-center border-t border-zinc-800/50 ${
        compact ? 'mt-4 gap-2 pt-3' : 'mt-4 gap-3 pt-3 sm:mt-6 sm:gap-4 sm:pt-4'
      }`}
    >
      <button
        onClick={onRespect}
        className={`group relative flex items-center gap-1.5 rounded-full font-medium transition-all ${
          compact
            ? 'px-3 py-1.5 text-sm'
            : 'h-11 gap-2 px-5 text-base sm:h-auto sm:px-5 sm:py-2.5'
        } ${
          hasRespected
            ? 'bg-brand shadow-brand/25 text-white shadow-lg'
            : 'hover:bg-brand-muted hover:text-brand bg-white/5 text-white/50'
        }`}
      >
        <div className='relative'>
          <Flower2 className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
          <AnimatePresence>
            {isRespecting && (
              <>
                {[...Array(compact ? 3 : 5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className='absolute top-1/2 left-1/2'
                    initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      scale: 1.2,
                      x: (i - (compact ? 1 : 2)) * (compact ? 10 : 15),
                      y: (compact ? -25 : -40) - i * (compact ? 3 : 5)
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                  >
                    <Flower2
                      className={`text-brand ${compact ? 'h-3 w-3' : 'h-4 w-4'}`}
                    />
                  </motion.div>
                ))}
              </>
            )}
          </AnimatePresence>
        </div>
        <span className='font-medium'>{localRespects}</span>
        {!compact && <span className='hidden sm:inline'>Respects</span>}
      </button>

      <button
        className={`flex items-center text-zinc-500 ${compact ? 'gap-1 text-sm' : 'gap-2'}`}
      >
        <MessageCircle className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
        <span>{commentCount}</span>
      </button>

      <div className='ml-auto flex items-center gap-2'>
        <ReportButton tombstoneId={tombstone.id} variant='icon' />

        <button
          onClick={() => setShareOpen(true)}
          className={`flex items-center rounded-full bg-white/5 font-medium text-white/50 transition-all hover:bg-white/10 hover:text-white ${
            compact
              ? 'gap-1 px-3 py-1.5 text-sm'
              : 'h-11 gap-2 px-5 text-base sm:h-auto sm:gap-2 sm:px-5 sm:py-2.5'
          }`}
        >
          <Share2 className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
          {!compact && <span className='hidden sm:inline'>Share</span>}
        </button>
      </div>

      <ShareSheet
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        data={{
          id: tombstone.id,
          title: tombstone.title,
          deathDate: tombstone.deathDate,
          story: tombstone.story,
          respectCount: localRespects,
          anonymousName: tombstone.anonymousName,
          isAscended: tombstone.isAscended,
          imageUrl: tombstone.imageUrl ?? undefined,
          hashtags: tombstone.hashtags
        }}
      />
    </div>
  );
}
