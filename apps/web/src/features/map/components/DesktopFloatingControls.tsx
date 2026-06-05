'use client';

/**
 * DesktopFloatingControls Component
 *
 * 데스크톱 전용 우측 플로팅 컨트롤
 * - My Location 버튼만 표시 (나머지는 MapSidePanel 툴바로 이동)
 */

import { LocateFixed } from 'lucide-react';

// ============================================
// 타입 정의
// ============================================

export type ViewMode = 'cluster' | 'markers';

export interface DesktopFloatingControlsProps {
  // My Location
  onMyLocationClick: () => void;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function DesktopFloatingControls({
  onMyLocationClick
}: DesktopFloatingControlsProps) {
  return (
    <div className='absolute right-4 bottom-8 z-20 hidden lg:block'>
      {/* My Location */}
      <button
        onClick={onMyLocationClick}
        className='hover:bg-brand-secondary-muted hover:text-brand-secondary flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900/90 text-zinc-400 shadow-lg backdrop-blur-xl transition-colors'
        title='My Location'
      >
        <LocateFixed className='h-5 w-5' />
      </button>
    </div>
  );
}
