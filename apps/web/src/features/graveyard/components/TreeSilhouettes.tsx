'use client';

import { motion } from 'motion/react';

export function TreeSilhouettes() {
  return (
    <>
      {/* Far background trees - smallest, darkest */}
      <div className='absolute inset-x-0 bottom-0 h-[70%]'>
        {/* Far left cluster */}
        <svg
          className='absolute bottom-0 -left-[5%] h-full w-auto opacity-40'
          viewBox='0 0 200 500'
          preserveAspectRatio='xMinYMax slice'
        >
          <DeadTree x={50} height={350} />
          <DeadTree x={100} height={280} />
          <DeadTree x={150} height={320} />
        </svg>

        {/* Far right cluster */}
        <svg
          className='absolute -right-[5%] bottom-0 h-full w-auto opacity-40'
          viewBox='0 0 200 500'
          preserveAspectRatio='xMaxYMax slice'
        >
          <DeadTree x={50} height={300} />
          <DeadTree x={100} height={380} />
          <DeadTree x={150} height={260} />
        </svg>
      </div>

      {/* Mid background trees */}
      <div className='absolute inset-x-0 bottom-0 h-[60%]'>
        {/* Left side */}
        <svg
          className='absolute bottom-0 -left-[2%] h-full w-auto opacity-60'
          viewBox='0 0 250 450'
          preserveAspectRatio='xMinYMax slice'
        >
          <SpookyTree x={80} height={400} variant='twisted' />
          <SpookyTree x={180} height={300} variant='bare' />
        </svg>

        {/* Right side */}
        <svg
          className='absolute -right-[2%] bottom-0 h-full w-auto opacity-60'
          viewBox='0 0 250 450'
          preserveAspectRatio='xMaxYMax slice'
        >
          <SpookyTree x={70} height={350} variant='bare' />
          <SpookyTree x={170} height={420} variant='twisted' />
        </svg>
      </div>

      {/* Foreground trees - largest, closest */}
      <div className='absolute inset-x-0 bottom-0 h-[50%]'>
        {/* Left prominent tree */}
        <svg
          className='absolute bottom-0 -left-[8%] h-full w-auto opacity-90'
          viewBox='0 0 300 400'
          preserveAspectRatio='xMinYMax slice'
        >
          <MainTree x={150} />
        </svg>

        {/* Right prominent tree */}
        <svg
          className='absolute -right-[8%] bottom-0 h-full w-auto opacity-90'
          viewBox='0 0 300 400'
          preserveAspectRatio='xMaxYMax slice'
        >
          <MainTree x={150} mirrored />
        </svg>
      </div>

      {/* Swaying branches animation overlay */}
      <SwayingBranches />
    </>
  );
}

// Dead tree - simple bare branches
function DeadTree({ x, height }: { x: number; height: number }) {
  const baseY = 500;
  return (
    <g fill='#0a0f1a'>
      {/* Trunk */}
      <path
        d={`
          M${x - 8} ${baseY}
          L${x - 5} ${baseY - height * 0.7}
          L${x} ${baseY - height}
          L${x + 5} ${baseY - height * 0.7}
          L${x + 8} ${baseY}
          Z
        `}
      />
      {/* Branches */}
      <path
        d={`
          M${x} ${baseY - height * 0.6}
          Q${x - 30} ${baseY - height * 0.8} ${x - 40} ${baseY - height * 0.75}
          M${x} ${baseY - height * 0.7}
          Q${x + 25} ${baseY - height * 0.85} ${x + 35} ${baseY - height * 0.8}
          M${x} ${baseY - height * 0.8}
          Q${x - 20} ${baseY - height * 0.95} ${x - 25} ${baseY - height * 0.9}
        `}
        strokeWidth='3'
        stroke='#0a0f1a'
        fill='none'
      />
    </g>
  );
}

// Spooky tree - more detailed
function SpookyTree({
  x,
  height,
  variant
}: {
  x: number;
  height: number;
  variant: 'twisted' | 'bare';
}) {
  const baseY = 450;

  if (variant === 'twisted') {
    return (
      <g fill='#070c14'>
        {/* Twisted trunk */}
        <path
          d={`
            M${x - 12} ${baseY}
            C${x - 15} ${baseY - height * 0.3} ${x - 5} ${baseY - height * 0.5} ${x - 8} ${baseY - height * 0.7}
            L${x} ${baseY - height}
            L${x + 8} ${baseY - height * 0.7}
            C${x + 5} ${baseY - height * 0.5} ${x + 15} ${baseY - height * 0.3} ${x + 12} ${baseY}
            Z
          `}
        />
        {/* Twisted branches */}
        <path
          d={`
            M${x - 5} ${baseY - height * 0.5}
            Q${x - 50} ${baseY - height * 0.6} ${x - 60} ${baseY - height * 0.65}
            Q${x - 55} ${baseY - height * 0.7} ${x - 70} ${baseY - height * 0.68}
            M${x + 5} ${baseY - height * 0.55}
            Q${x + 45} ${baseY - height * 0.65} ${x + 55} ${baseY - height * 0.62}
            M${x} ${baseY - height * 0.75}
            Q${x - 30} ${baseY - height * 0.9} ${x - 45} ${baseY - height * 0.85}
            M${x} ${baseY - height * 0.8}
            Q${x + 25} ${baseY - height * 0.95} ${x + 40} ${baseY - height * 0.9}
          `}
          strokeWidth='4'
          stroke='#070c14'
          fill='none'
        />
        {/* Small twigs */}
        <path
          d={`
            M${x - 60} ${baseY - height * 0.65}
            L${x - 65} ${baseY - height * 0.72}
            M${x - 60} ${baseY - height * 0.65}
            L${x - 70} ${baseY - height * 0.62}
            M${x + 55} ${baseY - height * 0.62}
            L${x + 62} ${baseY - height * 0.7}
            M${x + 55} ${baseY - height * 0.62}
            L${x + 65} ${baseY - height * 0.58}
          `}
          strokeWidth='2'
          stroke='#070c14'
          fill='none'
        />
      </g>
    );
  }

  // Bare variant
  return (
    <g fill='#070c14'>
      <path
        d={`
          M${x - 10} ${baseY}
          L${x - 6} ${baseY - height * 0.8}
          L${x} ${baseY - height}
          L${x + 6} ${baseY - height * 0.8}
          L${x + 10} ${baseY}
          Z
        `}
      />
      <path
        d={`
          M${x} ${baseY - height * 0.5}
          Q${x - 40} ${baseY - height * 0.6} ${x - 50} ${baseY - height * 0.55}
          M${x} ${baseY - height * 0.6}
          Q${x + 35} ${baseY - height * 0.7} ${x + 45} ${baseY - height * 0.65}
          M${x} ${baseY - height * 0.75}
          Q${x - 25} ${baseY - height * 0.85} ${x - 35} ${baseY - height * 0.82}
          M${x} ${baseY - height * 0.85}
          Q${x + 20} ${baseY - height * 0.95} ${x + 30} ${baseY - height * 0.92}
        `}
        strokeWidth='3'
        stroke='#070c14'
        fill='none'
      />
    </g>
  );
}

// Main foreground tree - most detailed
function MainTree({ x, mirrored }: { x: number; mirrored?: boolean }) {
  const transform = mirrored ? `scale(-1, 1) translate(${-x * 2}, 0)` : '';

  return (
    <g fill='#050a12' transform={transform}>
      {/* Thick trunk */}
      <path
        d={`
          M${x - 25} 400
          C${x - 28} 350 ${x - 20} 300 ${x - 22} 250
          C${x - 18} 200 ${x - 15} 150 ${x - 10} 100
          L${x} 50
          L${x + 10} 100
          C${x + 15} 150 ${x + 18} 200 ${x + 22} 250
          C${x + 20} 300 ${x + 28} 350 ${x + 25} 400
          Z
        `}
      />

      {/* Major branches */}
      <path
        d={`
          M${x - 15} 200
          Q${x - 80} 180 ${x - 120} 160
          Q${x - 100} 140 ${x - 140} 130

          M${x + 15} 180
          Q${x + 70} 150 ${x + 110} 140
          Q${x + 100} 120 ${x + 130} 100

          M${x - 10} 140
          Q${x - 50} 100 ${x - 80} 90

          M${x + 10} 120
          Q${x + 40} 80 ${x + 70} 60

          M${x} 80
          Q${x - 30} 40 ${x - 50} 30

          M${x} 70
          Q${x + 25} 30 ${x + 45} 20
        `}
        strokeWidth='8'
        stroke='#050a12'
        fill='none'
        strokeLinecap='round'
      />

      {/* Smaller branches */}
      <path
        d={`
          M${x - 120} 160
          L${x - 130} 145
          M${x - 120} 160
          L${x - 135} 165

          M${x - 140} 130
          L${x - 150} 115
          M${x - 140} 130
          L${x - 155} 135

          M${x + 110} 140
          L${x + 125} 130
          M${x + 110} 140
          L${x + 120} 155

          M${x + 130} 100
          L${x + 145} 90
          M${x + 130} 100
          L${x + 140} 110

          M${x - 80} 90
          L${x - 95} 75
          M${x - 80} 90
          L${x - 90} 100

          M${x + 70} 60
          L${x + 85} 45
          M${x + 70} 60
          L${x + 80} 70
        `}
        strokeWidth='4'
        stroke='#050a12'
        fill='none'
        strokeLinecap='round'
      />

      {/* Tiny twigs */}
      <path
        d={`
          M${x - 130} 145 L${x - 138} 138
          M${x - 135} 165 L${x - 145} 168
          M${x - 150} 115 L${x - 158} 108
          M${x + 125} 130 L${x + 135} 125
          M${x + 145} 90 L${x + 155} 85
          M${x - 95} 75 L${x - 105} 68
          M${x + 85} 45 L${x + 95} 38
          M${x - 50} 30 L${x - 60} 22
          M${x + 45} 20 L${x + 55} 12
        `}
        strokeWidth='2'
        stroke='#050a12'
        fill='none'
        strokeLinecap='round'
      />

      {/* Roots */}
      <path
        d={`
          M${x - 25} 400
          Q${x - 50} 405 ${x - 60} 410
          M${x - 20} 400
          Q${x - 35} 410 ${x - 45} 415
          M${x + 25} 400
          Q${x + 50} 405 ${x + 60} 410
          M${x + 20} 400
          Q${x + 35} 410 ${x + 45} 415
        `}
        strokeWidth='6'
        stroke='#050a12'
        fill='none'
        strokeLinecap='round'
      />
    </g>
  );
}

// Subtle swaying animation for some branches
function SwayingBranches() {
  return (
    <div className='pointer-events-none absolute inset-0 overflow-hidden'>
      {/* Left side swaying branch */}
      <motion.div
        className='absolute top-[20%] -left-[5%]'
        animate={{
          rotate: [-2, 2, -2]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        style={{ transformOrigin: 'left center' }}
      >
        <svg
          width='150'
          height='80'
          viewBox='0 0 150 80'
          className='opacity-80'
        >
          <path
            d='M0 40 Q50 30 100 35 Q130 38 150 32'
            stroke='#050a12'
            strokeWidth='4'
            fill='none'
            strokeLinecap='round'
          />
          <path
            d='M100 35 L110 25 M100 35 L115 40'
            stroke='#050a12'
            strokeWidth='2'
            fill='none'
            strokeLinecap='round'
          />
        </svg>
      </motion.div>

      {/* Right side swaying branch */}
      <motion.div
        className='absolute top-[25%] -right-[5%]'
        animate={{
          rotate: [2, -2, 2]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1
        }}
        style={{ transformOrigin: 'right center' }}
      >
        <svg
          width='150'
          height='80'
          viewBox='0 0 150 80'
          className='opacity-80'
        >
          <path
            d='M150 40 Q100 30 50 35 Q20 38 0 32'
            stroke='#050a12'
            strokeWidth='4'
            fill='none'
            strokeLinecap='round'
          />
          <path
            d='M50 35 L40 25 M50 35 L35 40'
            stroke='#050a12'
            strokeWidth='2'
            fill='none'
            strokeLinecap='round'
          />
        </svg>
      </motion.div>
    </div>
  );
}
