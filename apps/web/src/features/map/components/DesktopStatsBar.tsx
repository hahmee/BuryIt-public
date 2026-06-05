'use client';

/**
 * DesktopStatsBar Component
 *
 * 데스크톱 전용 하단 통계 바
 * - 활성/성불 묘비 수 표시
 * - 공유 버튼
 */

import { Share2 } from 'lucide-react';
import { motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface DesktopStatsBarProps {
  activeCount: number;
  ascendedCount: number;
  onShare: () => void;
  isLinkCopied: boolean;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function DesktopStatsBar({
  activeCount,
  ascendedCount,
  onShare,
  isLinkCopied
}: DesktopStatsBarProps) {
  return (
    <div className='absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 lg:block'>
      <motion.div
        className='flex items-center gap-3 rounded-xl bg-zinc-900/90 px-4 py-2.5 shadow-lg backdrop-blur-xl'
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className='flex items-center gap-1.5'>
          <div className='bg-brand h-2 w-2 rounded-full' />
          <span className='text-sm font-medium text-white'>{activeCount}</span>
          <span className='text-xs text-zinc-500'>active</span>
        </div>
        <div className='h-3 w-px bg-zinc-700' />
        <div className='flex items-center gap-1.5'>
          <div className='h-2 w-2 rounded-full bg-amber-500' />
          <span className='text-sm font-medium text-white'>
            {ascendedCount}
          </span>
          <span className='text-xs text-zinc-500'>ascended</span>
        </div>
        <div className='h-3 w-px bg-zinc-700' />
        <button
          onClick={onShare}
          className='flex items-center gap-1.5 rounded-lg px-2 py-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
        >
          {isLinkCopied ? (
            <span className='text-xs text-emerald-400'>Copied!</span>
          ) : (
            <>
              <Share2 className='h-3.5 w-3.5' />
              <span className='text-xs'>Share</span>
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
