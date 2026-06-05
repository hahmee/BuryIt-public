'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useMemo } from 'react';

// Seeded random number generator for consistent SSR/client rendering
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function StorytellingHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  // Scene transitions based on scroll
  const scene1Opacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.25],
    [1, 1, 0]
  );
  const scene2Opacity = useTransform(
    scrollYProgress,
    [0.15, 0.25, 0.4, 0.5],
    [0, 1, 1, 0]
  );
  const scene3Opacity = useTransform(
    scrollYProgress,
    [0.4, 0.5, 0.65, 0.75],
    [0, 1, 1, 0]
  );
  const scene4Opacity = useTransform(
    scrollYProgress,
    [0.65, 0.8, 1],
    [0, 1, 1]
  );

  // Pre-generated random data for consistent SSR/client rendering
  const starsData = useMemo(
    () =>
      [...Array(200)].map((_, i) => ({
        id: i,
        size: seededRandom(i * 3) * 2.5 + 0.5,
        left: seededRandom(i * 3 + 1) * 100,
        top: seededRandom(i * 3 + 2) * 70,
        duration: 2 + seededRandom(i * 3 + 3) * 3,
        delay: seededRandom(i * 3 + 4) * 3
      })),
    []
  );

  const cloudsData = useMemo(
    () =>
      [...Array(10)].map((_, i) => ({
        id: i,
        width: 250 + seededRandom(i * 5) * 350,
        height: 80 + seededRandom(i * 5 + 1) * 60,
        left: -5 + i * 12 + seededRandom(i * 5 + 2) * 5,
        top: 35 + seededRandom(i * 5 + 3) * 25,
        opacity1: 0.7 + seededRandom(i * 5 + 4) * 0.25,
        opacity2: 0.4 + seededRandom(i * 5 + 5) * 0.2,
        duration: 12 + seededRandom(i * 5 + 6) * 8,
        delay: seededRandom(i * 5 + 7) * 5
      })),
    []
  );

  const tombstonesData = useMemo(
    () =>
      [...Array(11)].map((_, i) => ({
        id: i,
        width: 12 + seededRandom(i * 4) * 20,
        height: 25 + seededRandom(i * 4 + 1) * 45,
        isRounded: i % 3 === 0,
        rotation: (seededRandom(i * 4 + 2) - 0.5) * 15,
        translateY: seededRandom(i * 4 + 3) * 10
      })),
    []
  );

  // Parallax effects
  const skyY = useTransform(scrollYProgress, [0, 1], [0, 400]);
  const moonY = useTransform(scrollYProgress, [0, 1], [0, 250]);
  const moonScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 0.9]);
  const cloudsY = useTransform(scrollYProgress, [0, 1], [0, 600]);
  const groundY = useTransform(scrollYProgress, [0.5, 1], [100, 0]);
  const groundOpacity = useTransform(scrollYProgress, [0.4, 0.7], [0, 1]);

  return (
    <div ref={containerRef} className='relative h-[400vh]'>
      <div className='sticky top-0 h-screen overflow-hidden'>
        {/* === BACKGROUND LAYERS === */}

        {/* Deep night sky */}
        <motion.div className='absolute inset-0' style={{ y: skyY }}>
          <div
            className='absolute inset-0 h-[150%]'
            style={{
              background: `linear-gradient(to bottom,
                #000308 0%,
                #010812 10%,
                #041525 25%,
                #082035 45%,
                #0c2845 65%,
                #0f3055 85%,
                #102a50 100%
              )`
            }}
          />
        </motion.div>

        {/* Stars */}
        <div className='absolute inset-0'>
          {starsData.map((star) => (
            <motion.div
              key={star.id}
              className='absolute rounded-full bg-white'
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: star.size,
                height: star.size
              }}
              animate={{
                opacity: [0.2, 0.9, 0.2],
                scale: [1, 1.2, 1]
              }}
              transition={{
                duration: star.duration,
                delay: star.delay,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          ))}
        </div>

        {/* Shooting stars */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`shoot-${i}`}
            className='to-brand-secondary absolute h-[2px] w-28 bg-gradient-to-r from-transparent via-white'
            style={{
              top: `${8 + i * 15}%`,
              left: '-120px',
              transform: 'rotate(-35deg)',
              filter: 'blur(0.5px)'
            }}
            animate={{
              x: ['0vw', '150vw'],
              opacity: [0, 1, 1, 0]
            }}
            transition={{
              duration: 1.8,
              delay: i * 8 + 3,
              repeat: Infinity,
              repeatDelay: 18,
              ease: 'easeOut'
            }}
          />
        ))}

        {/* Moon */}
        <motion.div
          className='absolute top-[10%] left-1/2 -translate-x-1/2'
          style={{ y: moonY, scale: moonScale }}
        >
          {/* Glow layers */}
          <div
            className='absolute -inset-40 rounded-full'
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.15) 0%, transparent 70%)'
            }}
          />
          <motion.div
            className='absolute -inset-20 rounded-full'
            animate={{ opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 6, repeat: Infinity }}
            style={{
              background:
                'radial-gradient(circle, rgba(255,250,220,0.3) 0%, transparent 70%)'
            }}
          />

          {/* Moon body */}
          <div className='relative h-48 w-48 md:h-64 md:w-64'>
            <svg viewBox='0 0 200 200' className='h-full w-full'>
              <defs>
                <radialGradient id='moonGrad' cx='35%' cy='35%' r='65%'>
                  <stop offset='0%' stopColor='#FFFEF8' />
                  <stop offset='40%' stopColor='#FEF9C3' />
                  <stop offset='100%' stopColor='#FDE68A' />
                </radialGradient>
              </defs>
              <circle cx='100' cy='100' r='95' fill='url(#moonGrad)' />
              <circle cx='60' cy='55' r='18' fill='#FEF3C7' opacity='0.4' />
              <circle cx='130' cy='50' r='12' fill='#FEF3C7' opacity='0.3' />
              <circle cx='105' cy='115' r='20' fill='#FEF3C7' opacity='0.25' />
              <circle cx='50' cy='120' r='14' fill='#FEF3C7' opacity='0.3' />
              <circle cx='140' cy='90' r='10' fill='#FEF3C7' opacity='0.25' />
            </svg>
          </div>
        </motion.div>

        {/* Clouds */}
        <motion.div className='absolute inset-0' style={{ y: cloudsY }}>
          {cloudsData.map((cloud) => (
            <motion.div
              key={`cloud-${cloud.id}`}
              className='absolute'
              style={{
                width: cloud.width,
                height: cloud.height,
                left: `${cloud.left}%`,
                top: `${cloud.top}%`,
                borderRadius: '50%',
                background: `radial-gradient(ellipse,
                  rgba(20,30,50,${cloud.opacity1}) 0%,
                  rgba(15,25,40,${cloud.opacity2}) 50%,
                  transparent 70%
                )`,
                filter: 'blur(25px)'
              }}
              animate={{
                x: [0, 40, 0],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{
                duration: cloud.duration,
                delay: cloud.delay,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          ))}
        </motion.div>

        {/* Ground/Graveyard appearing */}
        <motion.div
          className='absolute inset-x-0 bottom-0 h-[50%]'
          style={{ y: groundY, opacity: groundOpacity }}
        >
          {/* Ground gradient */}
          <div
            className='absolute inset-0'
            style={{
              background: `linear-gradient(to top,
                #040810 0%,
                #081520 30%,
                #0c1e30 60%,
                transparent 100%
              )`
            }}
          />

          {/* Distant tombstone silhouettes */}
          <div className='absolute inset-x-0 bottom-[20%] flex justify-center gap-6 px-8'>
            {tombstonesData.map((tombstone) => (
              <div
                key={tombstone.id}
                className='bg-black/60'
                style={{
                  width: tombstone.width,
                  height: tombstone.height,
                  borderRadius: tombstone.isRounded
                    ? '50% 50% 0 0'
                    : '3px 3px 0 0',
                  transform: `rotate(${tombstone.rotation}deg) translateY(${tombstone.translateY}px)`
                }}
              />
            ))}
          </div>

          {/* Tree silhouettes */}
          <svg
            className='absolute bottom-0 left-0 h-[70%] w-auto opacity-70'
            viewBox='0 0 150 250'
            preserveAspectRatio='xMinYMax slice'
          >
            <path
              d='M60 250 L60 120 Q45 100 35 70 Q50 90 60 80 Q48 60 45 35 Q58 55 63 45 Q55 25 60 10 Q68 30 72 25 Q78 10 82 25 Q88 30 95 10 Q90 25 82 45 Q87 55 100 35 Q97 60 85 80 Q95 90 110 70 Q100 100 85 120 L85 250 Z'
              fill='#020508'
            />
          </svg>
          <svg
            className='absolute right-0 bottom-0 h-[60%] w-auto opacity-60'
            viewBox='0 0 150 250'
            preserveAspectRatio='xMaxYMax slice'
          >
            <path
              d='M90 250 L90 140 Q75 120 65 90 Q80 110 90 100 Q78 80 75 55 Q88 75 93 65 Q85 45 90 30 Q98 50 102 45 Q108 30 112 45 Q118 50 125 30 Q120 45 112 65 Q117 75 130 55 Q127 80 115 100 Q125 110 140 90 Q130 120 115 140 L115 250 Z'
              fill='#020508'
            />
          </svg>
        </motion.div>

        {/* === STORY SCENES === */}

        {/* Scene 1: Opening */}
        <motion.div
          className='absolute inset-0 flex items-center justify-center'
          style={{ opacity: scene1Opacity }}
        >
          <div className='px-4 text-center'>
            <motion.p
              className='text-xl leading-relaxed font-light text-zinc-300 md:text-3xl'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              Everyone has something
            </motion.p>
            <motion.p
              className='mt-2 text-2xl font-medium text-white md:text-4xl'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8 }}
            >
              they want to <span className='text-brand-secondary'>bury</span>
            </motion.p>
          </div>
        </motion.div>

        {/* Scene 2: The pain */}
        <motion.div
          className='absolute inset-0 flex items-center justify-center'
          style={{ opacity: scene2Opacity }}
        >
          <div className='max-w-2xl px-4 text-center'>
            <p className='text-lg leading-relaxed text-zinc-400 md:text-2xl'>
              Secrets...
            </p>
            <p className='mt-3 text-lg leading-relaxed text-zinc-400 md:text-2xl'>
              Failures...
            </p>
            <p className='mt-3 text-lg leading-relaxed text-zinc-400 md:text-2xl'>
              Regrets...
            </p>
            <p className='mt-6 text-xl font-medium text-zinc-300 md:text-3xl'>
              We all carry them
            </p>
          </div>
        </motion.div>

        {/* Scene 3: The release */}
        <motion.div
          className='absolute inset-0 flex items-center justify-center'
          style={{ opacity: scene3Opacity }}
        >
          <div className='px-4 text-center'>
            <p className='text-xl leading-relaxed text-zinc-300 md:text-3xl'>
              It&apos;s time to
            </p>
            <p className='mt-2 text-2xl font-semibold text-white md:text-4xl'>
              let them <span className='text-amber-400'>rest</span>
            </p>
          </div>
        </motion.div>

        {/* Scene 4: BuryIt reveal */}
        <motion.div
          className='absolute inset-0 flex flex-col items-center justify-center'
          style={{ opacity: scene4Opacity }}
        >
          <div className='text-center'>
            <h1 className='relative'>
              <span className='block text-6xl font-black tracking-tight md:text-8xl lg:text-9xl'>
                <span className='bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent'>
                  Bury
                </span>
                <span className='bg-gradient-to-b from-zinc-400 via-zinc-500 to-zinc-600 bg-clip-text text-transparent'>
                  It
                </span>
              </span>
            </h1>
            <p className='mt-6 text-base text-zinc-500 md:text-lg'>R.I.P.</p>
          </div>
        </motion.div>

        {/* Scroll indicator - only on first scene */}
        <motion.div
          className='absolute bottom-16 left-1/2 -translate-x-1/2'
          style={{ opacity: scene1Opacity }}
        >
          <motion.div
            className='flex flex-col items-center gap-2'
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className='text-xs tracking-widest text-zinc-600 uppercase'>
              Scroll
            </span>
            <svg
              width='20'
              height='20'
              viewBox='0 0 24 24'
              fill='none'
              className='text-zinc-600'
            >
              <path
                d='M12 5v14M5 12l7 7 7-7'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              />
            </svg>
          </motion.div>
        </motion.div>

        {/* Floating spirits */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`spirit-${i}`}
            className='pointer-events-none absolute'
            style={{
              left: `${10 + i * 12}%`,
              bottom: '25%'
            }}
            animate={{
              y: [-20, -100, -20],
              x: [0, (i % 2 === 0 ? 1 : -1) * 25, 0],
              opacity: [0, 0.4, 0]
            }}
            transition={{
              duration: 7 + i * 0.3,
              delay: i * 1.5,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <div
              className='bg-brand-secondary/50 h-2.5 w-2.5 rounded-full'
              style={{ filter: 'blur(3px)' }}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
