'use client';

/**
 * MapLiveFeed Component
 *
 * 실시간 묘비 피드 패널
 * - WebSocket으로 수신된 새 묘비 표시
 * - 클릭 시 해당 위치로 이동
 */

import { getBurialStyle } from '@/features/burial/types/burial-styles';
import { TombIcon } from '@/components/icons/TombIcon';
import { MapPin, Radio, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LiveBurial } from '../types';

// ============================================
// 타입 정의
// ============================================

export interface MapLiveFeedProps {
  isOpen: boolean;
  onClose: () => void;
  liveFeed: LiveBurial[];
  onBurialClick: (burial: LiveBurial) => void;
  onClear: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapLiveFeed({
  isOpen,
  onClose,
  liveFeed,
  onBurialClick,
  onClear
}: MapLiveFeedProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className='absolute top-20 right-4 z-30 w-80 overflow-hidden rounded-xl border border-red-500/30 bg-zinc-950/95 shadow-2xl backdrop-blur-sm'
        >
          {/* Header */}
          <div className='flex items-center justify-between border-b border-red-500/20 bg-red-950/50 px-4 py-3'>
            <div className='flex items-center gap-2'>
              <motion.div
                className='h-2.5 w-2.5 rounded-full bg-red-500'
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <h3 className='font-bold text-red-200'>Live Feed</h3>
              <span className='rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400'>
                {liveFeed.length} new
              </span>
            </div>
            <button
              onClick={onClose}
              className='rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
            >
              <X className='h-4 w-4' />
            </button>
          </div>

          {/* Live burials list */}
          <div className='max-h-96 overflow-y-auto'>
            {liveFeed.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-12 text-center'>
                <motion.div
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Radio className='mb-3 h-8 w-8 text-zinc-600' />
                </motion.div>
                <p className='text-sm text-zinc-500'>
                  Waiting for new burials...
                </p>
                <p className='mt-1 text-xs text-zinc-600'>
                  New tombstones will appear here in real-time
                </p>
              </div>
            ) : (
              <div className='divide-y divide-zinc-800/50'>
                {liveFeed.map((burial, index) => (
                  <motion.button
                    key={burial.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => onBurialClick(burial)}
                    className='flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-zinc-800/50'
                  >
                    <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-800'>
                      <span className='text-lg'>
                        {(() => {
                          const style = burial.burialStyle
                            ? getBurialStyle(burial.burialStyle)
                            : null;
                          return style?.emoji || <TombIcon size='lg' />;
                        })()}
                      </span>
                    </div>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate font-medium text-white'>
                        {burial.title}
                      </p>
                      <div className='mt-1 flex items-center gap-2 text-xs text-zinc-500'>
                        <span className='flex items-center gap-1'>
                          <MapPin className='h-3 w-3' />
                          {burial.city || 'Unknown'}
                        </span>
                        <span>·</span>
                        <span>{burial.timeAgo}</span>
                      </div>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className='flex-shrink-0'
                    >
                      <span className='rounded-full bg-red-500/20 px-1.5 py-0.5 text-[10px] font-medium text-red-400'>
                        NEW
                      </span>
                    </motion.div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {liveFeed.length > 0 && (
            <div className='border-t border-zinc-800 bg-zinc-900/50 p-3'>
              <button
                onClick={onClear}
                className='w-full rounded-lg bg-zinc-800 py-2 text-sm text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white'
              >
                Clear all
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
