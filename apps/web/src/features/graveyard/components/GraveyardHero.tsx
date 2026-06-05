'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

export function GraveyardHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  const moonY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const moonScale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const fogOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.3]);

  return (
    <div ref={containerRef} className='relative h-[150vh]'>
      {/* Fixed hero content */}
      <div className='sticky top-0 h-screen overflow-hidden'>
        {/* Night sky */}
        <div className='absolute inset-0 bg-[#0a0a0a]' />

        {/* Stars - multiple layers */}
        <div className='absolute inset-0'>
          {[...Array(200)].map((_, i) => {
            const size = Math.random() * 2 + 1;
            const delay = Math.random() * 5;
            const duration = 3 + Math.random() * 4;
            return (
              <motion.div
                key={i}
                className='absolute rounded-full bg-white'
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 70}%`,
                  width: size,
                  height: size
                }}
                animate={{
                  opacity: [0.1, 0.8, 0.1],
                  scale: [1, 1.2, 1]
                }}
                transition={{
                  duration,
                  delay,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              />
            );
          })}
        </div>

        {/* Shooting stars */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`shoot-${i}`}
            className='absolute h-[1px] w-20 bg-gradient-to-r from-transparent via-white to-transparent'
            style={{
              top: `${10 + i * 15}%`,
              left: '-100px',
              transform: 'rotate(-45deg)'
            }}
            animate={{
              x: ['0vw', '150vw'],
              opacity: [0, 1, 1, 0]
            }}
            transition={{
              duration: 2,
              delay: i * 8 + 3,
              repeat: Infinity,
              repeatDelay: 15,
              ease: 'easeOut'
            }}
          />
        ))}

        {/* Giant Moon */}
        <motion.div
          className='absolute top-[5%] left-1/2 -translate-x-1/2'
          style={{ y: moonY, scale: moonScale }}
        >
          {/* Outer glow */}
          <div
            className='absolute -inset-40 rounded-full'
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.15) 0%, rgba(255,250,200,0.05) 40%, transparent 70%)'
            }}
          />

          {/* Moon halo */}
          <motion.div
            className='absolute -inset-20 rounded-full'
            animate={{
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.3) 0%, transparent 70%)'
            }}
          />

          {/* Moon body */}
          <div className='relative h-64 w-64 md:h-80 md:w-80'>
            <svg viewBox='0 0 200 200' className='h-full w-full'>
              <defs>
                <radialGradient id='moonGrad' cx='35%' cy='35%' r='65%'>
                  <stop offset='0%' stopColor='#FFFEF8' />
                  <stop offset='40%' stopColor='#FEF9C3' />
                  <stop offset='100%' stopColor='#FDE68A' />
                </radialGradient>
                <filter id='moonGlow'>
                  <feGaussianBlur stdDeviation='2' result='blur' />
                  <feMerge>
                    <feMergeNode in='blur' />
                    <feMergeNode in='SourceGraphic' />
                  </feMerge>
                </filter>
              </defs>
              <circle
                cx='100'
                cy='100'
                r='95'
                fill='url(#moonGrad)'
                filter='url(#moonGlow)'
              />
              {/* Craters */}
              <circle cx='60' cy='50' r='20' fill='#FEF3C7' opacity='0.4' />
              <circle cx='130' cy='45' r='12' fill='#FEF3C7' opacity='0.3' />
              <circle cx='110' cy='120' r='25' fill='#FEF3C7' opacity='0.25' />
              <circle cx='45' cy='130' r='15' fill='#FEF3C7' opacity='0.35' />
              <circle cx='150' cy='90' r='10' fill='#FEF3C7' opacity='0.3' />
              <circle cx='75' cy='100' r='12' fill='#FEF3C7' opacity='0.2' />
            </svg>

            {/* Moon light rays */}
            <div
              className='absolute inset-0 animate-pulse'
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(255,250,220,0.1) 10deg, transparent 20deg, transparent 40deg, rgba(255,250,220,0.08) 50deg, transparent 60deg, transparent 80deg, rgba(255,250,220,0.1) 90deg, transparent 100deg, transparent 120deg, rgba(255,250,220,0.08) 130deg, transparent 140deg, transparent 160deg, rgba(255,250,220,0.1) 170deg, transparent 180deg, transparent 200deg, rgba(255,250,220,0.08) 210deg, transparent 220deg, transparent 240deg, rgba(255,250,220,0.1) 250deg, transparent 260deg, transparent 280deg, rgba(255,250,220,0.08) 290deg, transparent 300deg, transparent 320deg, rgba(255,250,220,0.1) 330deg, transparent 340deg, transparent 360deg)',
                filter: 'blur(30px)',
                transform: 'scale(2.5)'
              }}
            />
          </div>
        </motion.div>

        {/* Mist layers */}
        <motion.div
          className='absolute inset-0'
          style={{ opacity: fogOpacity }}
        >
          {/* Bottom heavy fog */}
          <motion.div
            className='absolute inset-x-0 bottom-0 h-[60%]'
            animate={{ x: [-30, 30, -30] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              background:
                'linear-gradient(to top, rgba(8,15,30,0.98) 0%, rgba(15,25,45,0.8) 30%, rgba(20,35,60,0.4) 60%, transparent 100%)'
            }}
          />

          {/* Floating mist particles */}
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={`mist-${i}`}
              className='absolute rounded-full'
              style={{
                width: 200 + Math.random() * 300,
                height: 80 + Math.random() * 120,
                left: `${-10 + Math.random() * 100}%`,
                bottom: `${Math.random() * 40}%`,
                background:
                  'radial-gradient(ellipse, rgba(100,150,200,0.15) 0%, transparent 70%)',
                filter: 'blur(40px)'
              }}
              animate={{
                x: [-50, 50, -50],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 15 + Math.random() * 10,
                delay: Math.random() * 5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          ))}
        </motion.div>

        {/* Hero typography */}
        <motion.div
          className='absolute inset-0 flex flex-col items-center justify-center'
          style={{ y: titleY, opacity: titleOpacity }}
        >
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className='text-center'
          >
            {/* Tagline */}
            <motion.p
              className='mb-4 text-sm tracking-[0.4em] text-zinc-500 uppercase md:text-base'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              Where burdens find rest
            </motion.p>

            {/* Main title */}
            <h1 className='relative'>
              <span className='block text-7xl font-black tracking-tight text-transparent md:text-9xl'>
                <span
                  className='bg-gradient-to-b from-white via-zinc-300 to-zinc-600 bg-clip-text'
                  style={{
                    textShadow: '0 0 80px rgba(255,255,255,0.3)'
                  }}
                >
                  THE
                </span>
              </span>
              <span className='relative -mt-2 block text-8xl font-black tracking-tight md:-mt-4 md:text-[12rem]'>
                <span className='bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-700 bg-clip-text text-transparent'>
                  GRAVEYARD
                </span>
                {/* Glow effect */}
                <span
                  className='from-brand-secondary/20 absolute inset-0 bg-gradient-to-b via-transparent to-transparent bg-clip-text text-transparent blur-2xl'
                  aria-hidden='true'
                >
                  GRAVEYARD
                </span>
              </span>
            </h1>

            {/* Subtitle */}
            <motion.p
              className='mt-6 text-lg text-zinc-400 md:mt-8 md:text-xl'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 1 }}
            >
              Bury your past. Find your peace.
            </motion.p>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            className='absolute bottom-20 left-1/2 -translate-x-1/2'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <motion.div
              className='flex flex-col items-center gap-2'
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className='text-xs tracking-widest text-zinc-600 uppercase'>
                Scroll to explore
              </span>
              <svg
                width='24'
                height='24'
                viewBox='0 0 24 24'
                fill='none'
                className='text-zinc-600'
              >
                <path
                  d='M12 5v14M5 12l7 7 7-7'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Floating spirits/souls */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`spirit-${i}`}
            className='pointer-events-none absolute'
            style={{
              left: `${10 + i * 12}%`,
              bottom: '20%'
            }}
            animate={{
              y: [-20, -150, -20],
              x: [0, (i % 2 === 0 ? 1 : -1) * 30, 0],
              opacity: [0, 0.6, 0]
            }}
            transition={{
              duration: 8 + i * 0.5,
              delay: i * 1.5,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <div
              className='bg-brand-secondary/60 h-3 w-3 rounded-full'
              style={{ filter: 'blur(4px)' }}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
