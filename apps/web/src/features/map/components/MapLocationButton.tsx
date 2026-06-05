'use client';

/**
 * MapLocationButton Component
 *
 * 내 위치로 이동 버튼
 */

import { LocateFixed } from 'lucide-react';

// ============================================
// 타입 정의
// ============================================

export interface MapLocationButtonProps {
  onClick: () => void;
  className?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapLocationButton({
  onClick,
  className = ''
}: MapLocationButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`hover:bg-brand-secondary-muted hover:text-brand-secondary flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900/80 text-zinc-400 backdrop-blur-xl transition-colors ${className}`}
      title='My location'
    >
      <LocateFixed className='h-4 w-4' />
    </button>
  );
}
