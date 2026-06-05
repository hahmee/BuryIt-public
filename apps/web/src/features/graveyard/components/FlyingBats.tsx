'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

interface FlyingBatsProps {
  count?: number;
}

export function FlyingBats({ count = 12 }: FlyingBatsProps) {
  const [bats, setBats] = useState<BatConfig[]>([]);

  useEffect(() => {
    // Generate bat configurations on client side
    const newBats: BatConfig[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      startX: Math.random() * 100,
      startY: 20 + Math.random() * 40,
      size: 15 + Math.random() * 20,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 15,
      direction: Math.random() > 0.5 ? 1 : -1,
      amplitude: 30 + Math.random() * 50
    }));
    setBats(newBats);
  }, [count]);

  return (
    <div className='pointer-events-none fixed inset-0 z-20 overflow-hidden'>
      {bats.map((bat) => (
        <Bat key={bat.id} config={bat} />
      ))}
    </div>
  );
}

interface BatConfig {
  id: number;
  startX: number;
  startY: number;
  size: number;
  duration: number;
  delay: number;
  direction: number;
  amplitude: number;
}

function Bat({ config }: { config: BatConfig }) {
  const {
    startX: _startX,
    startY,
    size,
    duration,
    delay,
    direction,
    amplitude
  } = config;

  return (
    <motion.div
      className='absolute'
      style={{
        left: direction > 0 ? '-5%' : '105%',
        top: `${startY}%`
      }}
      animate={{
        x: direction > 0 ? ['0vw', '110vw'] : ['0vw', '-110vw'],
        y: [0, -amplitude, amplitude / 2, -amplitude / 2, 0]
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        repeatDelay: Math.random() * 10 + 5,
        ease: 'linear',
        y: {
          duration: duration / 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }
      }}
    >
      <motion.svg
        width={size}
        height={size * 0.5}
        viewBox='0 0 40 20'
        className='text-zinc-900'
        animate={{
          scaleX: [1, 0.3, 1]
        }}
        transition={{
          duration: 0.15,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        {/* Bat silhouette */}
        <path
          d={`
            M20 10
            Q15 8 10 5
            Q5 2 0 8
            Q3 10 5 9
            Q8 12 10 10
            Q12 14 15 12
            Q17 15 20 14
            Q23 15 25 12
            Q28 14 30 10
            Q32 12 35 9
            Q37 10 40 8
            Q35 2 30 5
            Q25 8 20 10
            Z
          `}
          fill='currentColor'
        />
        {/* Body */}
        <ellipse cx='20' cy='12' rx='3' ry='4' fill='currentColor' />
        {/* Head */}
        <circle cx='20' cy='8' r='2.5' fill='currentColor' />
        {/* Ears */}
        <path d='M17 6 L18 3 L19 6 Z' fill='currentColor' />
        <path d='M21 6 L22 3 L23 6 Z' fill='currentColor' />
      </motion.svg>
    </motion.div>
  );
}

// Occasional single bat that flies across dramatically
export function DramaticBat() {
  const [trigger, setTrigger] = useState(false);

  useEffect(() => {
    const interval = setInterval(
      () => {
        setTrigger(true);
        setTimeout(() => setTrigger(false), 3000);
      },
      20000 + Math.random() * 15000
    );

    return () => clearInterval(interval);
  }, []);

  if (!trigger) return null;

  return (
    <motion.div
      className='pointer-events-none fixed z-30'
      initial={{ x: '-10vw', y: '30vh' }}
      animate={{
        x: '110vw',
        y: ['30vh', '20vh', '40vh', '25vh']
      }}
      transition={{
        duration: 2.5,
        ease: 'easeInOut'
      }}
    >
      <motion.svg
        width={60}
        height={30}
        viewBox='0 0 40 20'
        className='text-zinc-800'
        animate={{
          scaleX: [1, 0.2, 1]
        }}
        transition={{
          duration: 0.12,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        <path
          d={`
            M20 10
            Q15 8 10 5
            Q5 2 0 8
            Q3 10 5 9
            Q8 12 10 10
            Q12 14 15 12
            Q17 15 20 14
            Q23 15 25 12
            Q28 14 30 10
            Q32 12 35 9
            Q37 10 40 8
            Q35 2 30 5
            Q25 8 20 10
            Z
          `}
          fill='currentColor'
        />
        <ellipse cx='20' cy='12' rx='3' ry='4' fill='currentColor' />
        <circle cx='20' cy='8' r='2.5' fill='currentColor' />
        <path d='M17 6 L18 3 L19 6 Z' fill='currentColor' />
        <path d='M21 6 L22 3 L23 6 Z' fill='currentColor' />
      </motion.svg>
    </motion.div>
  );
}
