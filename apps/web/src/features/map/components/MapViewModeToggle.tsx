'use client';

/**
 * MapViewModeToggle Component
 *
 * 지도 뷰 모드 토글 (Cluster / Markers)
 */

import { MapPin, Sparkles } from 'lucide-react';

// ============================================
// 타입 정의
// ============================================

export type MapViewMode = 'cluster' | 'markers';

export interface MapViewModeToggleProps {
  viewMode: MapViewMode;
  onViewModeChange: (mode: MapViewMode) => void;
  className?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapViewModeToggle({
  viewMode,
  onViewModeChange,
  className = ''
}: MapViewModeToggleProps) {
  return (
    <div
      className={`flex h-10 items-center gap-0.5 rounded-xl bg-zinc-900/80 p-1 backdrop-blur-xl ${className}`}
    >
      <button
        onClick={() => onViewModeChange('cluster')}
        className={`flex h-8 items-center gap-1.5 rounded-lg px-2 text-sm transition-colors ${
          viewMode === 'cluster'
            ? 'bg-gradient-to-r from-orange-500/80 to-pink-500/80 text-white'
            : 'text-zinc-400 hover:text-white'
        }`}
        title='Cluster view'
      >
        <Sparkles className='h-3.5 w-3.5' />
        <span className='hidden sm:inline'>Cluster</span>
      </button>
      <button
        onClick={() => onViewModeChange('markers')}
        className={`flex h-8 items-center gap-1.5 rounded-lg px-2 text-sm transition-colors ${
          viewMode === 'markers'
            ? 'from-brand/80 bg-gradient-to-r to-purple-500/80 text-white'
            : 'text-zinc-400 hover:text-white'
        }`}
        title='Markers view'
      >
        <MapPin className='h-3.5 w-3.5' />
        <span className='hidden sm:inline'>Markers</span>
      </button>
    </div>
  );
}
