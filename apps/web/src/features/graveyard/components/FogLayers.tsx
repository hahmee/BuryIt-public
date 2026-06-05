'use client';

import { motion } from 'motion/react';

interface FogLayersProps {
  intensity?: 'light' | 'medium' | 'heavy';
}

// 고정된 시드 값 (hydration mismatch 방지)
const SEEDS = {
  fog: [0.2, 0.7, 0.4, 0.9, 0.1, 0.6, 0.3, 0.8],
  wisp: [0.5, 0.3, 0.8, 0.2],
  particle: [
    0.1, 0.9, 0.4, 0.6, 0.2, 0.8, 0.3, 0.7, 0.5, 0.15, 0.85, 0.45, 0.65, 0.25,
    0.75
  ]
};

export function FogLayers({ intensity = 'medium' }: FogLayersProps) {
  const config = {
    light: { opacity: 0.4, blur: 30, layers: 4 },
    medium: { opacity: 0.6, blur: 35, layers: 6 },
    heavy: { opacity: 0.8, blur: 40, layers: 8 }
  }[intensity];

  return (
    <div className='pointer-events-none fixed inset-0 z-20 overflow-hidden'>
      {/* Ground-hugging dense fog */}
      <div className='absolute inset-x-0 bottom-0 h-[45%]'>
        {/* Base fog layer */}
        <motion.div
          className='absolute inset-0'
          animate={{ x: [-50, 50, -50] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background: `linear-gradient(to top,
              rgba(15,25,40,${0.9 * config.opacity}) 0%,
              rgba(20,35,55,${0.6 * config.opacity}) 30%,
              rgba(25,40,60,${0.3 * config.opacity}) 60%,
              transparent 100%
            )`
          }}
        />

        {/* Rolling fog clouds */}
        {Array.from({ length: config.layers }).map((_, i) => {
          const seed = SEEDS.fog[i % SEEDS.fog.length];
          return (
            <motion.div
              key={`fog-${i}`}
              className='absolute'
              style={{
                width: 300 + seed * 400,
                height: 120 + seed * 80,
                left: `${-15 + i * (100 / config.layers)}%`,
                bottom: `${seed * 25}%`,
                borderRadius: '50%',
                background: `radial-gradient(ellipse,
                  rgba(40,60,85,${(0.5 + seed * 0.3) * config.opacity}) 0%,
                  rgba(30,50,75,${(0.25 + seed * 0.2) * config.opacity}) 50%,
                  transparent 70%
                )`,
                filter: `blur(${config.blur}px)`
              }}
              animate={{
                x: [0, 100 + seed * 80, 0],
                opacity: [0.3, 0.7, 0.3],
                scale: [1, 1.15, 1]
              }}
              transition={{
                duration: 18 + seed * 12,
                delay: seed * 8,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          );
        })}
      </div>

      {/* Mid-level drifting wisps */}
      <div className='absolute inset-0'>
        {Array.from({ length: Math.ceil(config.layers / 2) }).map((_, i) => {
          const seed = SEEDS.wisp[i % SEEDS.wisp.length];
          return (
            <motion.div
              key={`wisp-${i}`}
              className='absolute'
              style={{
                width: 250 + seed * 200,
                height: 60 + seed * 50,
                top: `${25 + seed * 35}%`,
                left: '-20%',
                borderRadius: '50%',
                background: `radial-gradient(ellipse,
                  rgba(60,80,110,${0.2 * config.opacity}) 0%,
                  transparent 70%
                )`,
                filter: `blur(${config.blur - 5}px)`
              }}
              animate={{
                x: ['-20%', '120%'],
                opacity: [0, 0.5, 0.5, 0]
              }}
              transition={{
                duration: 35 + seed * 20,
                delay: i * 10,
                repeat: Infinity,
                ease: 'linear'
              }}
            />
          );
        })}
      </div>

      {/* Creeping ground mist streaks */}
      <div className='absolute inset-x-0 bottom-0 h-[25%]'>
        <motion.div
          className='absolute inset-0'
          animate={{ backgroundPosition: ['0% 0%', '100% 0%'] }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          style={{
            background: `
              repeating-linear-gradient(
                90deg,
                transparent 0%,
                rgba(50,70,100,${0.25 * config.opacity}) 8%,
                transparent 16%
              )
            `,
            backgroundSize: '200% 100%',
            filter: `blur(${config.blur - 10}px)`
          }}
        />
      </div>

      {/* Eerie colored accents */}
      <motion.div
        className='absolute inset-x-0 bottom-0 h-[35%]'
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          background: `radial-gradient(ellipse 90% 50% at 25% 100%,
            rgba(80,150,180,${0.12 * config.opacity}) 0%,
            transparent 60%
          )`
        }}
      />
      <motion.div
        className='absolute inset-x-0 bottom-0 h-[35%]'
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 2
        }}
        style={{
          background: `radial-gradient(ellipse 70% 45% at 75% 100%,
            rgba(120,80,150,${0.08 * config.opacity}) 0%,
            transparent 60%
          )`
        }}
      />

      {/* Swirling mist particles */}
      {Array.from({ length: 15 }).map((_, i) => {
        const seed = SEEDS.particle[i % SEEDS.particle.length];
        return (
          <motion.div
            key={`particle-${i}`}
            className='absolute rounded-full'
            style={{
              width: 80 + seed * 120,
              height: 80 + seed * 120,
              left: `${seed * 100}%`,
              top: `${50 + seed * 40}%`,
              background: `radial-gradient(circle,
                rgba(70,100,130,${(0.12 + seed * 0.1) * config.opacity}) 0%,
                transparent 70%
              )`,
              filter: `blur(${config.blur - 5}px)`
            }}
            animate={{
              x: [0, 50 - seed * 100],
              y: [0, 30 - seed * 60],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{
              duration: 12 + seed * 8,
              delay: seed * 5,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut'
            }}
          />
        );
      })}
    </div>
  );
}
