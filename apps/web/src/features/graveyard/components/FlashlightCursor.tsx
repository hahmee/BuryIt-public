'use client';

import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

interface FlashlightCursorProps {
  enabled?: boolean;
  radius?: number;
  intensity?: number;
}

export function FlashlightCursor({
  enabled = true,
  radius = 250,
  intensity = 0.85
}: FlashlightCursorProps) {
  const [isClient, setIsClient] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring animation for cursor following
  const springConfig = { damping: 25, stiffness: 200 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    setIsClient(true);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  if (!enabled || !isClient) return null;

  return (
    <>
      {/* Dark overlay with flashlight cutout */}
      <motion.div
        className='pointer-events-none fixed inset-0 z-40'
        style={{
          background: `radial-gradient(circle ${radius}px at var(--mouse-x) var(--mouse-y),
            transparent 0%,
            transparent 20%,
            rgba(0,0,0,${intensity * 0.3}) 40%,
            rgba(0,0,0,${intensity * 0.6}) 60%,
            rgba(0,0,0,${intensity * 0.8}) 80%,
            rgba(0,0,0,${intensity}) 100%
          )`,
          // @ts-expect-error CSS custom properties
          '--mouse-x': x.get() + 'px',
          '--mouse-y': y.get() + 'px'
        }}
      >
        <motion.div
          className='absolute'
          style={{
            x,
            y,
            translateX: '-50%',
            translateY: '-50%'
          }}
        >
          {/* Inner glow */}
          <div
            className='rounded-full'
            style={{
              width: radius * 2,
              height: radius * 2,
              background: `radial-gradient(circle,
                rgba(255,250,220,0.08) 0%,
                rgba(255,250,200,0.04) 30%,
                transparent 70%
              )`,
              filter: 'blur(20px)'
            }}
          />
        </motion.div>
      </motion.div>

      {/* Lantern glow effect at cursor */}
      <motion.div
        className='pointer-events-none fixed z-50'
        style={{
          x,
          y,
          translateX: '-50%',
          translateY: '-50%'
        }}
      >
        {/* Warm light core */}
        <motion.div
          className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.6, 0.8, 0.6]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <div
            className='rounded-full'
            style={{
              width: 80,
              height: 80,
              background: `radial-gradient(circle,
                rgba(255,200,100,0.3) 0%,
                rgba(255,180,80,0.15) 40%,
                transparent 70%
              )`,
              filter: 'blur(10px)'
            }}
          />
        </motion.div>

        {/* Flickering effect */}
        <motion.div
          className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
          animate={{
            opacity: [0.4, 0.7, 0.5, 0.8, 0.4]
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            ease: 'linear'
          }}
        >
          <div
            className='rounded-full'
            style={{
              width: 40,
              height: 40,
              background: `radial-gradient(circle,
                rgba(255,220,150,0.5) 0%,
                transparent 70%
              )`
            }}
          />
        </motion.div>

        {/* Small lantern icon */}
        <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'>
          <svg
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            className='opacity-60'
          >
            <path
              d='M9 18h6M10 22h4M12 2v1M4.22 4.22l.71.71M18.36 4.93l.71-.71M2 12h1M21 12h1'
              stroke='#fbbf24'
              strokeWidth='1.5'
              strokeLinecap='round'
            />
            <path
              d='M12 6a6 6 0 016 6c0 2.22-1.21 4.16-3 5.2V18a1 1 0 01-1 1h-4a1 1 0 01-1-1v-.8c-1.79-1.04-3-2.98-3-5.2a6 6 0 016-6z'
              stroke='#fbbf24'
              strokeWidth='1.5'
              fill='rgba(251,191,36,0.2)'
            />
          </svg>
        </div>
      </motion.div>

      {/* Update CSS variables for the gradient */}
      <motion.div
        className='fixed'
        style={{ display: 'none' }}
        onUpdate={() => {
          document.documentElement.style.setProperty(
            '--mouse-x',
            `${x.get()}px`
          );
          document.documentElement.style.setProperty(
            '--mouse-y',
            `${y.get()}px`
          );
        }}
      />
    </>
  );
}
