'use client';

/**
 * MobileMapFab
 *
 * 모바일 지도 우측 하단 floating action 메뉴.
 *
 * - 메인 FAB 탭 → 확장 메뉴 토글
 * - 확장 메뉴: Bury Mode 토글 · 내 위치로 이동 · 방향(bearing/pitch) 리셋
 * - 표시 조건은 부모(`MobileMapLayout`)가 결정 — `visible=false` 면 렌더 X
 *
 * fabOpen 상태는 외부 노출이 필요 없어 컴포넌트 내부에서 관리한다.
 */

import { useState } from 'react';
import {
  Compass as CompassIcon,
  Crosshair,
  DotsThree,
  Shovel as ShovelIcon,
  X
} from '@phosphor-icons/react';

export interface MobileMapFabProps {
  visible: boolean;
  buryMode: boolean;
  onToggleBuryMode: () => void;
  onLocateUser: () => void;
  onResetBearing: () => void;
}

export function MobileMapFab({
  visible,
  buryMode,
  onToggleBuryMode,
  onLocateUser,
  onResetBearing
}: MobileMapFabProps) {
  const [fabOpen, setFabOpen] = useState(false);

  if (!visible) return null;

  const closeAfter = (handler: () => void) => () => {
    handler();
    setFabOpen(false);
  };

  return (
    <div
      className='absolute right-4 z-50 flex flex-col-reverse items-center gap-3'
      style={{ bottom: 'calc(160px + env(safe-area-inset-bottom))' }}
    >
      {/* 메인 FAB */}
      <button
        type='button'
        onClick={() => setFabOpen((prev) => !prev)}
        className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all active:scale-95 ${
          fabOpen ? 'bg-zinc-700 text-white' : 'bg-white text-zinc-900'
        }`}
        aria-label={fabOpen ? 'Close map actions' : 'Open map actions'}
        aria-expanded={fabOpen}
      >
        {fabOpen ? (
          <X className='h-5 w-5' weight='bold' />
        ) : (
          <DotsThree className='h-6 w-6' weight='bold' />
        )}
      </button>

      {/* 확장 메뉴 */}
      {fabOpen && (
        <>
          {/* Bury Mode */}
          <button
            type='button'
            onClick={closeAfter(onToggleBuryMode)}
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-all active:scale-95 ${
              buryMode ? 'bg-red-500 text-white' : 'bg-white text-zinc-900'
            }`}
            aria-label='Toggle bury mode'
            aria-pressed={buryMode}
          >
            <ShovelIcon className='h-5 w-5' weight='fill' />
          </button>

          {/* 내 위치 */}
          <button
            type='button'
            onClick={closeAfter(onLocateUser)}
            className='flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg transition-all active:scale-95'
            aria-label='Center to my location'
          >
            <Crosshair className='h-5 w-5' weight='bold' />
          </button>

          {/* 방향 리셋 */}
          <button
            type='button'
            onClick={closeAfter(onResetBearing)}
            className='flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg transition-all active:scale-95'
            aria-label='Reset map bearing'
          >
            <CompassIcon className='h-5 w-5' weight='bold' />
          </button>
        </>
      )}
    </div>
  );
}
