'use client';

import { motion } from 'motion/react';

export function Moon() {
  return (
    <div className='pointer-events-none absolute top-[5%] left-1/2 -translate-x-1/2'>
      {/* Outer glow - largest */}
      <div
        className='absolute rounded-full'
        style={{
          width: '400px',
          height: '400px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle, rgba(255,250,220,0.15) 0%, rgba(255,250,220,0.05) 40%, transparent 70%)',
          filter: 'blur(20px)'
        }}
      />

      {/* Middle glow */}
      <div
        className='absolute rounded-full'
        style={{
          width: '250px',
          height: '250px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle, rgba(255,250,205,0.3) 0%, rgba(255,250,205,0.1) 50%, transparent 80%)',
          filter: 'blur(10px)'
        }}
      />

      {/* Inner glow */}
      <div
        className='absolute rounded-full'
        style={{
          width: '180px',
          height: '180px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle, rgba(255,255,240,0.5) 0%, transparent 70%)',
          filter: 'blur(5px)'
        }}
      />

      {/* Moon body */}
      <svg
        width='140'
        height='140'
        viewBox='0 0 140 140'
        fill='none'
        className='relative drop-shadow-[0_0_60px_rgba(255,250,200,0.6)]'
      >
        <defs>
          <radialGradient id='moonGradient' cx='30%' cy='30%' r='70%'>
            <stop offset='0%' stopColor='#fffef5' />
            <stop offset='50%' stopColor='#fef9c3' />
            <stop offset='100%' stopColor='#fde68a' />
          </radialGradient>
          <filter id='moonShadow' x='-20%' y='-20%' width='140%' height='140%'>
            <feDropShadow
              dx='0'
              dy='0'
              stdDeviation='3'
              floodColor='#fef3c7'
              floodOpacity='0.8'
            />
          </filter>
        </defs>

        {/* Main moon circle */}
        <circle
          cx='70'
          cy='70'
          r='65'
          fill='url(#moonGradient)'
          filter='url(#moonShadow)'
        />

        {/* Craters - subtle */}
        <circle cx='45' cy='45' r='12' fill='#fef3c7' opacity='0.4' />
        <circle cx='85' cy='35' r='8' fill='#fef3c7' opacity='0.3' />
        <circle cx='75' cy='80' r='15' fill='#fef3c7' opacity='0.25' />
        <circle cx='35' cy='85' r='10' fill='#fef3c7' opacity='0.35' />
        <circle cx='95' cy='65' r='6' fill='#fef3c7' opacity='0.3' />
        <circle cx='55' cy='70' r='7' fill='#fef3c7' opacity='0.2' />
        <circle cx='60' cy='30' r='5' fill='#fef3c7' opacity='0.25' />
      </svg>

      {/* Static dark clouds near moon */}
      <DarkCloud x={-120} y={-20} scale={1.2} opacity={0.7} />
      <DarkCloud x={80} y={30} scale={0.9} opacity={0.6} />
      <DarkCloud x={-80} y={60} scale={0.7} opacity={0.5} />
      <DarkCloud x={100} y={-30} scale={0.8} opacity={0.55} />

      {/* Clouds passing */}
      <Cloud
        delay={0}
        duration={35}
        startX={-200}
        y={20}
        scale={1}
        opacity={0.4}
      />
      <Cloud
        delay={12}
        duration={40}
        startX={-250}
        y={-10}
        scale={0.8}
        opacity={0.3}
      />
      <Cloud
        delay={25}
        duration={30}
        startX={-180}
        y={50}
        scale={0.6}
        opacity={0.25}
      />
    </div>
  );
}

function Cloud({
  delay,
  duration,
  startX,
  y,
  scale,
  opacity
}: {
  delay: number;
  duration: number;
  startX: number;
  y: number;
  scale: number;
  opacity: number;
}) {
  return (
    <motion.div
      className='absolute'
      style={{
        top: y,
        left: '50%'
      }}
      initial={{ x: startX, opacity: 0 }}
      animate={{
        x: [startX, startX + 500],
        opacity: [0, opacity, opacity, 0]
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'linear'
      }}
    >
      <svg
        width={150 * scale}
        height={60 * scale}
        viewBox='0 0 150 60'
        fill='none'
      >
        <ellipse cx='75' cy='35' rx='60' ry='20' fill='#1e293b' opacity='0.8' />
        <ellipse cx='45' cy='30' rx='35' ry='18' fill='#1e293b' opacity='0.8' />
        <ellipse
          cx='105'
          cy='32'
          rx='30'
          ry='15'
          fill='#1e293b'
          opacity='0.8'
        />
        <ellipse cx='65' cy='25' rx='25' ry='15' fill='#1e293b' opacity='0.8' />
      </svg>
    </motion.div>
  );
}

function DarkCloud({
  x,
  y,
  scale,
  opacity
}: {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}) {
  return (
    <motion.div
      className='absolute'
      style={{
        top: y,
        left: '50%',
        x,
        opacity
      }}
      initial={{ opacity: 0 }}
      animate={{
        opacity: [opacity * 0.8, opacity, opacity * 0.8],
        y: [y - 3, y + 3, y - 3]
      }}
      transition={{
        duration: 8 + Math.random() * 4,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    >
      <svg
        width={120 * scale}
        height={50 * scale}
        viewBox='0 0 120 50'
        fill='none'
      >
        {/* Main cloud body - darker, more ominous */}
        <ellipse cx='60' cy='30' rx='50' ry='18' fill='#0f172a' opacity='0.9' />
        <ellipse
          cx='35'
          cy='25'
          rx='30'
          ry='15'
          fill='#1e293b'
          opacity='0.85'
        />
        <ellipse
          cx='85'
          cy='28'
          rx='25'
          ry='12'
          fill='#1e293b'
          opacity='0.85'
        />
        <ellipse cx='50' cy='20' rx='20' ry='12' fill='#0f172a' opacity='0.8' />
        <ellipse
          cx='70'
          cy='22'
          rx='18'
          ry='10'
          fill='#1e293b'
          opacity='0.75'
        />
        {/* Subtle highlight on top edge */}
        <ellipse cx='55' cy='15' rx='15' ry='6' fill='#334155' opacity='0.3' />
      </svg>
    </motion.div>
  );
}
