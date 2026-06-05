'use client';

/**
 * MobileLiveFeedSheet Component
 *
 * 모바일 전용 라이브 피드 바텀시트
 * - Live Feed 버튼 클릭 시 하단에서 슬라이드업
 * - 실시간 묘비 목록 가로 스크롤
 * - 클릭 시 해당 위치로 지도 이동
 */

import { getBurialStyle } from '@/features/burial/types/burial-styles';
import { Radio } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LiveBurial } from '../types';

// ============================================
// 타입 정의
// ============================================

export interface MobileLiveFeedSheetProps {
  isOpen: boolean;
  onClose: () => void;
  liveFeed: LiveBurial[];
  onBurialClick: (burial: LiveBurial) => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MobileLiveFeedSheet({
  isOpen,
  onClose,
  liveFeed,
  onBurialClick
}: MobileLiveFeedSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-40 bg-black/40 lg:hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className='fixed right-0 bottom-0 left-0 z-50 rounded-t-xl border-t border-zinc-800 bg-zinc-900/95 backdrop-blur-xl lg:hidden'
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Handle */}
            <div className='flex justify-center py-2'>
              <div className='h-1 w-8 rounded-full bg-zinc-600' />
            </div>

            {/* Content */}
            <div className='px-3 pb-4'>
              {/* Header */}
              <div className='mb-2 flex items-center gap-2'>
                <Radio className='text-brand-secondary h-4 w-4' />
                <span className='text-sm font-medium text-white'>
                  Live Feed
                </span>
              </div>

              {/* Horizontal scroll list */}
              <div className='flex gap-2 overflow-x-auto pb-1'>
                {liveFeed.slice(0, 5).map((burial, index) => {
                  const burialStyle = getBurialStyle(
                    burial.burialStyle || 'tombstone'
                  );
                  return (
                    <button
                      key={burial.id}
                      className={`flex flex-shrink-0 items-center gap-2 rounded-lg p-2.5 ${
                        index === 0 ? 'bg-brand-secondary/15' : 'bg-zinc-800'
                      }`}
                      onClick={() => onBurialClick(burial)}
                    >
                      <span className='text-lg'>{burialStyle.emoji}</span>
                      <div className='w-24'>
                        <p className='truncate text-left text-sm text-white'>
                          {burial.title}
                        </p>
                        <p className='text-left text-[10px] text-zinc-500'>
                          {burial.city}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
