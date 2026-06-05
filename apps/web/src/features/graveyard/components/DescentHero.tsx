'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

export function DescentHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  // Parallax effects - descending through sky
  const skyY = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const cloudsY = useTransform(scrollYProgress, [0, 1], [0, 500]);
  const moonY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const moonScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.2, 0.8]);
  const titleY = useTransform(scrollYProgress, [0, 0.5], [0, -150]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const cloudsOpacity = useTransform(scrollYProgress, [0.3, 0.7], [1, 0]);
  const groundOpacity = useTransform(scrollYProgress, [0.4, 0.8], [0, 1]);

  return (
    <div ref={containerRef} className='relative h-[180vh]'>
      <div className='sticky top-0 h-screen overflow-hidden'>
        {/* Deep night sky gradient */}
        <motion.div className='absolute inset-0' style={{ y: skyY }}>
          <div
            className='absolute inset-0'
            style={{
              background: `linear-gradient(to bottom,
                #000510 0%,
                #020818 15%,
                #051530 35%,
                #0a1e40 55%,
                #0d2550 75%,
                #102a55 100%
              )`
            }}
          />
        </motion.div>

        {/* Stars - multiple layers */}
        <div className='absolute inset-0'>
          {[...Array(150)].map((_, i) => {
            const size = Math.random() * 2.5 + 0.5;
            const delay = Math.random() * 5;
            const duration = 2 + Math.random() * 4;
            return (
              <motion.div
                key={i}
                className='absolute rounded-full bg-white'
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 80}%`,
                  width: size,
                  height: size
                }}
                animate={{
                  opacity: [0.3, 1, 0.3],
                  scale: [1, 1.3, 1]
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
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={`shoot-${i}`}
            className='to-brand-secondary absolute h-[2px] w-24 bg-gradient-to-r from-transparent via-white'
            style={{
              top: `${5 + i * 12}%`,
              left: '-100px',
              transform: 'rotate(-35deg)',
              filter: 'blur(0.5px)'
            }}
            animate={{
              x: ['0vw', '150vw'],
              opacity: [0, 1, 1, 0]
            }}
            transition={{
              duration: 1.5,
              delay: i * 7 + 2,
              repeat: Infinity,
              repeatDelay: 20,
              ease: 'easeOut'
            }}
          />
        ))}

        {/* Giant Moon */}
        <motion.div
          className='absolute top-[8%] left-1/2 -translate-x-1/2'
          style={{ y: moonY, scale: moonScale }}
        >
          {/* Outer glow */}
          <div
            className='absolute -inset-32 rounded-full'
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.2) 0%, rgba(255,250,200,0.08) 40%, transparent 70%)'
            }}
          />

          {/* Moon halo */}
          <motion.div
            className='absolute -inset-16 rounded-full'
            animate={{
              opacity: [0.4, 0.6, 0.4]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.35) 0%, transparent 70%)'
            }}
          />

          {/* Moon body */}
          <div className='relative h-56 w-56 md:h-72 md:w-72'>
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
              <circle cx='60' cy='50' r='18' fill='#FEF3C7' opacity='0.4' />
              <circle cx='130' cy='45' r='12' fill='#FEF3C7' opacity='0.3' />
              <circle cx='110' cy='115' r='22' fill='#FEF3C7' opacity='0.25' />
              <circle cx='45' cy='125' r='14' fill='#FEF3C7' opacity='0.35' />
              <circle cx='145' cy='85' r='9' fill='#FEF3C7' opacity='0.3' />
              <circle cx='75' cy='95' r='11' fill='#FEF3C7' opacity='0.2' />
            </svg>

            {/* Moon rays */}
            <motion.div
              className='absolute inset-0'
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(255,250,220,0.08) 5deg, transparent 10deg, transparent 20deg, rgba(255,250,220,0.06) 25deg, transparent 30deg, transparent 40deg, rgba(255,250,220,0.08) 45deg, transparent 50deg, transparent 60deg, rgba(255,250,220,0.06) 65deg, transparent 70deg, transparent 80deg, rgba(255,250,220,0.08) 85deg, transparent 90deg)',
                filter: 'blur(20px)',
                transform: 'scale(2)'
              }}
            />
          </div>
        </motion.div>

        {/* Cloud layers - passing through */}
        <motion.div
          className='absolute inset-0'
          style={{ y: cloudsY, opacity: cloudsOpacity }}
        >
          {/* Upper clouds */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={`cloud-${i}`}
              className='absolute'
              style={{
                width: 300 + Math.random() * 400,
                height: 100 + Math.random() * 80,
                left: `${-10 + i * 15 + Math.random() * 10}%`,
                top: `${40 + Math.random() * 30}%`,
                borderRadius: '50%',
                background: `radial-gradient(ellipse,
                  rgba(30,41,59,${0.8 + Math.random() * 0.2}) 0%,
                  rgba(30,41,59,${0.4 + Math.random() * 0.2}) 50%,
                  transparent 70%
                )`,
                filter: 'blur(30px)'
              }}
              animate={{
                x: [0, 50, 0],
                opacity: [0.6, 0.9, 0.6]
              }}
              transition={{
                duration: 15 + Math.random() * 10,
                delay: Math.random() * 5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          ))}

          {/* Dense cloud band in middle */}
          <div
            className='absolute inset-x-0 top-[50%] h-[30%]'
            style={{
              background: `linear-gradient(to bottom,
                transparent 0%,
                rgba(30,41,59,0.7) 30%,
                rgba(30,41,59,0.9) 50%,
                rgba(30,41,59,0.7) 70%,
                transparent 100%
              )`,
              filter: 'blur(20px)'
            }}
          />
        </motion.div>

        {/* Ground/graveyard silhouette appearing */}
        <motion.div
          className='absolute inset-x-0 bottom-0 h-[40%]'
          style={{ opacity: groundOpacity }}
        >
          {/* Ground gradient */}
          <div
            className='absolute inset-0'
            style={{
              background: `linear-gradient(to top,
                #050a12 0%,
                #0a1525 40%,
                #0f1d30 70%,
                transparent 100%
              )`
            }}
          />

          {/* Silhouette tombstones in distance */}
          <div className='absolute inset-x-0 bottom-[15%] flex justify-center gap-4 opacity-40'>
            {[...Array(9)].map((_, i) => (
              <motion.div
                key={i}
                className='bg-black/70'
                style={{
                  width: 15 + Math.random() * 25,
                  height: 30 + Math.random() * 50,
                  borderRadius: i % 3 === 0 ? '50% 50% 0 0' : '3px 3px 0 0',
                  transform: `rotate(${(Math.random() - 0.5) * 12}deg)`
                }}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 0.4 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              />
            ))}
          </div>

          {/* Tree silhouettes */}
          <svg
            className='absolute bottom-0 left-0 h-[60%] w-auto opacity-60'
            viewBox='0 0 200 300'
            preserveAspectRatio='xMinYMax slice'
          >
            <path
              d='M80 300 L80 150 Q60 130 50 100 Q70 120 80 110 Q65 90 60 60 Q80 85 85 75 Q75 50 80 30 Q90 60 95 55 Q100 30 105 55 Q110 60 120 30 Q115 50 105 75 Q110 85 130 60 Q125 90 110 110 Q120 120 140 100 Q130 130 110 150 L110 300 Z'
              fill='#030810'
            />
          </svg>
          <svg
            className='absolute right-0 bottom-0 h-[50%] w-auto opacity-50'
            viewBox='0 0 200 300'
            preserveAspectRatio='xMaxYMax slice'
          >
            <path
              d='M120 300 L120 180 Q100 160 90 130 Q110 150 120 140 Q105 120 100 90 Q120 115 125 105 Q115 80 120 60 Q130 90 135 85 Q140 60 145 85 Q150 90 160 60 Q155 80 145 105 Q150 115 170 90 Q165 120 150 140 Q160 150 180 130 Q170 160 150 180 L150 300 Z'
              fill='#030810'
            />
          </svg>
        </motion.div>

        {/* Title - floating in the sky */}
        <motion.div
          className='absolute inset-0 flex flex-col items-center justify-center'
          style={{ y: titleY, opacity: titleOpacity }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className='text-center'
          >
            <motion.p
              className='mb-4 text-sm tracking-[0.4em] text-zinc-400 uppercase md:text-base'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Where burdens find rest
            </motion.p>

            <h1 className='relative'>
              <span className='block text-6xl font-black tracking-tight md:text-8xl'>
                <span className='bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent'>
                  THE
                </span>
              </span>
              <span className='relative -mt-2 block text-7xl font-black tracking-tight md:-mt-4 md:text-9xl'>
                <span className='bg-gradient-to-b from-zinc-100 via-zinc-300 to-zinc-600 bg-clip-text text-transparent'>
                  GRAVEYARD
                </span>
              </span>
            </h1>

            <motion.p
              className='mt-6 text-base text-zinc-400 md:mt-8 md:text-lg'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              Bury your past. Find your peace.
            </motion.p>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            className='absolute bottom-24 left-1/2 -translate-x-1/2'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <motion.div
              className='flex flex-col items-center gap-2'
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className='text-xs tracking-widest text-zinc-500 uppercase'>
                Descend
              </span>
              <svg
                width='20'
                height='20'
                viewBox='0 0 24 24'
                fill='none'
                className='text-zinc-500'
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

        {/* Floating souls/spirits */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`spirit-${i}`}
            className='pointer-events-none absolute'
            style={{
              left: `${15 + i * 14}%`,
              bottom: '30%'
            }}
            animate={{
              y: [-10, -80, -10],
              x: [0, (i % 2 === 0 ? 1 : -1) * 20, 0],
              opacity: [0, 0.5, 0]
            }}
            transition={{
              duration: 6 + i * 0.5,
              delay: i * 2,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <div
              className='bg-brand-secondary/50 h-3 w-3 rounded-full'
              style={{ filter: 'blur(3px)' }}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
