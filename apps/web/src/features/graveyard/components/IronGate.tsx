'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

export function IronGate() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });

  // Gate animation - opens as user scrolls
  const leftGateRotate = useTransform(scrollYProgress, [0, 0.5], [0, -105]);
  const rightGateRotate = useTransform(scrollYProgress, [0, 0.5], [0, 105]);
  const gateOpacity = useTransform(scrollYProgress, [0.4, 0.7], [1, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0.3, 0.6], [0, 1]);

  return (
    <div ref={containerRef} className='relative h-[200vh]'>
      {/* Fixed gate container */}
      <div className='sticky top-0 h-screen overflow-hidden'>
        {/* Background - dark graveyard */}
        <div className='absolute inset-0 bg-[#0a0a0a]' />

        {/* Distant graveyard silhouette visible through gate */}
        <motion.div
          className='absolute inset-0'
          style={{ opacity: contentOpacity }}
        >
          <div
            className='absolute inset-0'
            style={{
              background: `linear-gradient(to bottom,
                #030712 0%,
                #0a1628 30%,
                #0f1d32 60%,
                #050a12 100%
              )`
            }}
          />
          {/* Silhouette tombstones in distance */}
          <div className='absolute inset-x-0 bottom-[20%] flex justify-center gap-8 opacity-30'>
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className='bg-black/80'
                style={{
                  width: 20 + Math.random() * 30,
                  height: 40 + Math.random() * 60,
                  borderRadius: i % 2 === 0 ? '50% 50% 0 0' : '2px',
                  transform: `rotate(${(Math.random() - 0.5) * 10}deg)`
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Iron Gate Frame */}
        <motion.div
          className='absolute inset-0 flex items-center justify-center'
          style={{ opacity: gateOpacity }}
        >
          {/* Stone pillars */}
          <div className='absolute top-[10%] bottom-[10%] left-[10%] w-20 md:w-28'>
            <svg
              viewBox='0 0 100 400'
              className='h-full w-full'
              preserveAspectRatio='none'
            >
              <defs>
                <linearGradient
                  id='pillar-grad'
                  x1='0%'
                  y1='0%'
                  x2='100%'
                  y2='0%'
                >
                  <stop offset='0%' stopColor='#374151' />
                  <stop offset='50%' stopColor='#4b5563' />
                  <stop offset='100%' stopColor='#1f2937' />
                </linearGradient>
              </defs>
              {/* Pillar body */}
              <rect
                x='10'
                y='50'
                width='80'
                height='350'
                fill='url(#pillar-grad)'
              />
              {/* Pillar cap */}
              <path d='M0 50 L50 10 L100 50 Z' fill='#4b5563' />
              <rect x='0' y='45' width='100' height='15' fill='#374151' />
              {/* Skull decoration */}
              <circle cx='50' cy='100' r='20' fill='#1f2937' />
              <circle cx='42' cy='95' r='5' fill='#0f172a' />
              <circle cx='58' cy='95' r='5' fill='#0f172a' />
              <path
                d='M42 110 Q50 115 58 110'
                stroke='#0f172a'
                strokeWidth='3'
                fill='none'
              />
            </svg>
          </div>

          <div className='absolute top-[10%] right-[10%] bottom-[10%] w-20 md:w-28'>
            <svg
              viewBox='0 0 100 400'
              className='h-full w-full'
              preserveAspectRatio='none'
            >
              <rect
                x='10'
                y='50'
                width='80'
                height='350'
                fill='url(#pillar-grad)'
              />
              <path d='M0 50 L50 10 L100 50 Z' fill='#4b5563' />
              <rect x='0' y='45' width='100' height='15' fill='#374151' />
              <circle cx='50' cy='100' r='20' fill='#1f2937' />
              <circle cx='42' cy='95' r='5' fill='#0f172a' />
              <circle cx='58' cy='95' r='5' fill='#0f172a' />
              <path
                d='M42 110 Q50 115 58 110'
                stroke='#0f172a'
                strokeWidth='3'
                fill='none'
              />
            </svg>
          </div>

          {/* Arch text */}
          <div className='absolute top-[8%] left-1/2 -translate-x-1/2'>
            <svg viewBox='0 0 400 80' className='w-64 md:w-96'>
              <defs>
                <linearGradient
                  id='arch-grad'
                  x1='0%'
                  y1='0%'
                  x2='0%'
                  y2='100%'
                >
                  <stop offset='0%' stopColor='#6b7280' />
                  <stop offset='100%' stopColor='#374151' />
                </linearGradient>
              </defs>
              {/* Arch shape */}
              <path
                d='M20 80 L20 40 Q20 10 200 10 Q380 10 380 40 L380 80'
                fill='none'
                stroke='url(#arch-grad)'
                strokeWidth='12'
              />
              {/* Text */}
              <text
                x='200'
                y='55'
                textAnchor='middle'
                fill='#9ca3af'
                fontSize='28'
                fontFamily='serif'
                letterSpacing='8'
              >
                GRAVEYARD
              </text>
            </svg>
          </div>

          {/* Left Gate */}
          <motion.div
            className='absolute top-[18%] bottom-[15%] left-[18%] w-[32%] origin-left'
            style={{
              rotateY: leftGateRotate,
              transformStyle: 'preserve-3d',
              perspective: '1000px'
            }}
          >
            <GateSVG side='left' />
          </motion.div>

          {/* Right Gate */}
          <motion.div
            className='absolute top-[18%] right-[18%] bottom-[15%] w-[32%] origin-right'
            style={{
              rotateY: rightGateRotate,
              transformStyle: 'preserve-3d',
              perspective: '1000px'
            }}
          >
            <GateSVG side='right' />
          </motion.div>
        </motion.div>

        {/* Enter text */}
        <motion.div
          className='absolute bottom-[15%] left-1/2 -translate-x-1/2'
          style={{ opacity: gateOpacity }}
          animate={{
            y: [0, 10, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <div className='flex flex-col items-center gap-3'>
            <span className='text-sm tracking-[0.3em] text-zinc-500 uppercase'>
              Scroll to enter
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
          </div>
        </motion.div>

        {/* Fog at the bottom */}
        <div
          className='absolute inset-x-0 bottom-0 h-32'
          style={{
            background:
              'linear-gradient(to top, rgba(10,20,30,0.9) 0%, transparent 100%)'
          }}
        />
      </div>
    </div>
  );
}

function GateSVG({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox='0 0 200 400'
      className='h-full w-full'
      preserveAspectRatio='none'
      style={{
        filter: 'drop-shadow(4px 0 8px rgba(0,0,0,0.5))'
      }}
    >
      <defs>
        <linearGradient
          id={`gate-grad-${side}`}
          x1='0%'
          y1='0%'
          x2='100%'
          y2='0%'
        >
          <stop offset='0%' stopColor='#1f2937' />
          <stop offset='50%' stopColor='#374151' />
          <stop offset='100%' stopColor='#1f2937' />
        </linearGradient>
        <linearGradient
          id={`bar-grad-${side}`}
          x1='0%'
          y1='0%'
          x2='100%'
          y2='0%'
        >
          <stop offset='0%' stopColor='#111827' />
          <stop offset='50%' stopColor='#1f2937' />
          <stop offset='100%' stopColor='#111827' />
        </linearGradient>
      </defs>

      {/* Gate frame */}
      <rect
        x='0'
        y='0'
        width='200'
        height='400'
        fill='none'
        stroke={`url(#gate-grad-${side})`}
        strokeWidth='8'
      />

      {/* Horizontal bars */}
      <rect
        x='0'
        y='0'
        width='200'
        height='12'
        fill={`url(#gate-grad-${side})`}
      />
      <rect
        x='0'
        y='120'
        width='200'
        height='8'
        fill={`url(#gate-grad-${side})`}
      />
      <rect
        x='0'
        y='250'
        width='200'
        height='8'
        fill={`url(#gate-grad-${side})`}
      />
      <rect
        x='0'
        y='388'
        width='200'
        height='12'
        fill={`url(#gate-grad-${side})`}
      />

      {/* Vertical bars with spikes */}
      {[20, 50, 80, 110, 140, 170].map((x, i) => (
        <g key={i}>
          {/* Bar */}
          <rect
            x={x}
            y='12'
            width='8'
            height='376'
            fill={`url(#bar-grad-${side})`}
          />
          {/* Spike top */}
          <path
            d={`M${x - 2} 12 L${x + 4} -15 L${x + 10} 12 Z`}
            fill='#374151'
          />
          {/* Decorative circle */}
          <circle
            cx={x + 4}
            cy='65'
            r='8'
            fill='none'
            stroke='#374151'
            strokeWidth='2'
          />
          <circle
            cx={x + 4}
            cy='185'
            r='8'
            fill='none'
            stroke='#374151'
            strokeWidth='2'
          />
          <circle
            cx={x + 4}
            cy='320'
            r='8'
            fill='none'
            stroke='#374151'
            strokeWidth='2'
          />
        </g>
      ))}

      {/* Center decorative element */}
      <g transform='translate(85, 150)'>
        {/* Cross */}
        <rect x='10' y='0' width='10' height='60' fill='#4b5563' />
        <rect x='0' y='15' width='30' height='10' fill='#4b5563' />
        {/* Skull below */}
        <ellipse cx='15' cy='80' rx='15' ry='12' fill='#374151' />
        <circle cx='10' cy='77' r='4' fill='#1f2937' />
        <circle cx='20' cy='77' r='4' fill='#1f2937' />
        <path
          d='M8 88 Q15 92 22 88'
          stroke='#1f2937'
          strokeWidth='2'
          fill='none'
        />
      </g>

      {/* Rust/age spots */}
      <circle cx='30' cy='200' r='3' fill='#78350f' opacity='0.4' />
      <circle cx='160' cy='300' r='4' fill='#78350f' opacity='0.3' />
      <circle cx='90' cy='350' r='2' fill='#78350f' opacity='0.5' />
    </svg>
  );
}
