'use client';

/**
 * MapAmbientParticles Component
 *
 * 지도 배경에 떠다니는 입자 효과
 * - 결정론적 위치 (hydration mismatch 방지)
 * - 부드러운 떠다니는 애니메이션
 */

import { motion } from 'motion/react';

// ============================================
// 타입 정의
// ============================================

export interface MapAmbientParticlesProps {
  /** 입자 개수 (기본값: 30) */
  count?: number;
  /** 입자 색상 (기본값: white/20) */
  color?: string;
}

// ============================================
// 컴포넌트 구현
// ============================================

export function MapAmbientParticles({
  count = 30,
  color = 'bg-white/20'
}: MapAmbientParticlesProps) {
  return (
    <div className='pointer-events-none absolute inset-0 z-10'>
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          className={`absolute h-1 w-1 rounded-full ${color}`}
          style={{
            // 결정론적 위치 계산 (hydration mismatch 방지)
            left: `${(i * 37 + 13) % 100}%`,
            top: `${(i * 53 + 7) % 100}%`
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{
            duration: 5 + (i % 5),
            repeat: Infinity,
            delay: i * 0.3
          }}
        />
      ))}
    </div>
  );
}
