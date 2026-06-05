'use client';

import { motion } from 'motion/react';
import { useMemo } from 'react';

interface FirefliesProps {
  count?: number;
}

function seededRandom(seed: string, index: number): number {
  const hash = seed
    .split('')
    .reduce((acc, char, i) => acc + char.charCodeAt(0) * (i + 1), 0);
  const x = Math.sin(hash + index) * 10000;
  return x - Math.floor(x);
}

export function Fireflies({ count = 50 }: FirefliesProps) {
  const fireflies = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: seededRandom('firefly-x', i) * 100,
      top: 20 + seededRandom('firefly-y', i) * 80,
      size: 2 + seededRandom('firefly-size', i) * 4,
      duration: 3 + seededRandom('firefly-dur', i) * 4,
      delay: seededRandom('firefly-delay', i) * 5,
      moveX: (seededRandom('firefly-mx', i) - 0.5) * 100,
      moveY: (seededRandom('firefly-my', i) - 0.5) * 60
    }));
  }, [count]);

  return (
    <div className='pointer-events-none absolute inset-0 overflow-hidden'>
      {fireflies.map((fly) => (
        <motion.div
          key={fly.id}
          className='absolute rounded-full'
          style={{
            left: `${fly.left}%`,
            top: `${fly.top}%`,
            width: fly.size,
            height: fly.size,
            background:
              'radial-gradient(circle, rgba(0,245,212,1) 0%, rgba(0,245,212,0.5) 40%, transparent 70%)',
            boxShadow: `0 0 ${fly.size * 3}px ${fly.size}px rgba(0,245,212,0.4)`
          }}
          animate={{
            x: [0, fly.moveX, 0],
            y: [0, fly.moveY, 0],
            opacity: [0, 1, 1, 0],
            scale: [0.5, 1, 1, 0.5]
          }}
          transition={{
            duration: fly.duration,
            delay: fly.delay,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
