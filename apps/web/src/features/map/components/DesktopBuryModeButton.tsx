'use client';

/**
 * DesktopBuryModeButton Component
 *
 * 데스크톱 전용 Bury 모드 토글 버튼
 * - Bury Here 클릭 → buryMode 활성화
 * - 활성화 시 지도 클릭으로 핀 드롭
 */

import { MapPin, X } from 'lucide-react';
import { motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface DesktopBuryModeButtonProps {
  buryMode: boolean;
  onToggle: () => void;
  /** 드롭된 핀이 있거나 묘비가 선택되었을 때 버튼 숨김 */
  isHidden?: boolean;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function DesktopBuryModeButton({
  buryMode,
  onToggle,
  isHidden = false
}: DesktopBuryModeButtonProps) {
  if (isHidden) return null;

  return (
    <motion.div
      className='absolute right-6 bottom-36 z-20 hidden lg:block'
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
    >
      <button
        onClick={onToggle}
        className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-lg backdrop-blur-xl transition-all ${
          buryMode
            ? 'bg-brand ring-brand/50 text-white ring-2'
            : 'bg-zinc-900/90 text-zinc-400 hover:bg-zinc-800 hover:text-white'
        }`}
      >
        <MapPin
          className={`h-4 w-4 ${buryMode ? 'text-white' : 'text-brand'}`}
        />
        <span>{buryMode ? 'Click map to bury' : 'Bury Here'}</span>
        {buryMode && <X className='ml-1 h-3.5 w-3.5' />}
      </button>
    </motion.div>
  );
}
