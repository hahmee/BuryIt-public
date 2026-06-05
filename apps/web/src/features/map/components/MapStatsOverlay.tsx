'use client';

/**
 * MapStatsOverlay Component
 *
 * 지도 위 통계 오버레이 레전드
 * - Burial Density 범례 표시
 * - 국가 수 / 총 묘비 수 표시
 */

import { BarChart3 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface MapStatsOverlayProps {
  isOpen: boolean;
  countryBurialStats: Record<string, number>;
}

// ============================================
// 상수 정의
// ============================================

const LEGEND_ITEMS = [
  { color: 'rgba(244, 114, 182, 0.75)', label: '1,500+', glow: true },
  { color: 'rgba(236, 72, 153, 0.7)', label: '1,001-1,500' },
  { color: 'rgba(217, 70, 239, 0.65)', label: '601-1,000' },
  { color: 'rgba(168, 85, 247, 0.6)', label: '301-600' },
  { color: 'rgba(126, 34, 206, 0.55)', label: '101-300' },
  { color: 'rgba(88, 28, 135, 0.5)', label: '1-100' }
];

// ============================================
// 컴포넌트 구현
// ============================================

export function MapStatsOverlay({
  isOpen,
  countryBurialStats
}: MapStatsOverlayProps) {
  const totalCountries = Object.keys(countryBurialStats).length;
  const totalBurials = Object.values(countryBurialStats).reduce(
    (a, b) => a + b,
    0
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className='border-brand/30 absolute bottom-24 left-4 z-30 overflow-hidden rounded-xl border bg-zinc-950/90 shadow-2xl backdrop-blur-xl lg:bottom-8'
        >
          {/* Header */}
          <div className='border-brand/20 from-brand/10 border-b bg-gradient-to-r to-fuchsia-950/80 px-4 py-2.5'>
            <div className='flex items-center gap-2'>
              <BarChart3 className='text-brand h-4 w-4' />
              <h3 className='text-brand/80 text-sm font-semibold'>
                Burial Density
              </h3>
            </div>
          </div>

          {/* Legend Items */}
          <div className='space-y-1 p-3'>
            {LEGEND_ITEMS.map((item, index) => (
              <div key={index} className='flex items-center gap-2.5'>
                <div
                  className={`h-4 w-6 rounded ${item.glow ? 'ring-1 ring-pink-400/50' : ''}`}
                  style={{ backgroundColor: item.color }}
                />
                <span className='text-xs text-zinc-400'>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Footer Stats */}
          <div className='border-t border-zinc-800 bg-zinc-900/50 px-4 py-2.5'>
            <div className='flex items-center justify-between text-xs'>
              <span className='text-zinc-500'>Total Countries</span>
              <span className='text-brand font-medium'>{totalCountries}</span>
            </div>
            <div className='mt-1 flex items-center justify-between text-xs'>
              <span className='text-zinc-500'>Total Burials</span>
              <span className='font-medium text-fuchsia-400'>
                {totalBurials.toLocaleString()}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
