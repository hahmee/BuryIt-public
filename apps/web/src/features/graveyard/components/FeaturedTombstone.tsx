'use client';

import { motion } from 'motion/react';
import { Flower2, Sparkles } from 'lucide-react';
import type { Tombstone } from '../types';

interface FeaturedTombstoneProps {
  tombstone: Tombstone;
  onClick?: () => void;
}

export function FeaturedTombstone({
  tombstone,
  onClick
}: FeaturedTombstoneProps) {
  const formattedDate = new Date(tombstone.deathDate).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }
  );

  return (
    <motion.div
      className='group relative cursor-pointer'
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Moonlight beam effect */}
      <div className='pointer-events-none absolute -inset-20 -z-10'>
        <motion.div
          className='absolute inset-0'
          animate={{
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{
            background:
              'conic-gradient(from 180deg at 50% 0%, transparent 0deg, rgba(255,250,220,0.1) 60deg, rgba(255,250,220,0.15) 90deg, rgba(255,250,220,0.1) 120deg, transparent 180deg)'
          }}
        />
      </div>

      {/* Ground glow */}
      <div className='pointer-events-none absolute -bottom-8 left-1/2 h-20 w-80 -translate-x-1/2'>
        <div
          className='absolute inset-0'
          style={{
            background:
              'radial-gradient(ellipse 100% 100% at 50% 0%, rgba(100,200,255,0.15) 0%, rgba(100,255,200,0.1) 40%, transparent 70%)'
          }}
        />
      </div>

      {/* Main monument SVG */}
      <svg viewBox='0 0 240 340' className='mx-auto h-72 w-auto md:h-96'>
        <defs>
          {/* Moonlight glow filter */}
          <filter id='moonGlow' x='-50%' y='-50%' width='200%' height='200%'>
            <feGaussianBlur stdDeviation='3' result='blur' />
            <feMerge>
              <feMergeNode in='blur' />
              <feMergeNode in='SourceGraphic' />
            </feMerge>
          </filter>
          {/* Edge highlight */}
          <linearGradient id='edgeLight' x1='0%' y1='0%' x2='100%' y2='0%'>
            <stop offset='0%' stopColor='rgba(200,220,255,0.3)' />
            <stop offset='50%' stopColor='rgba(200,220,255,0)' />
            <stop offset='100%' stopColor='rgba(200,220,255,0.2)' />
          </linearGradient>
        </defs>

        {/* Ground mound */}
        <ellipse cx='120' cy='320' rx='100' ry='20' fill='#050a12' />

        {/* Base platform */}
        <rect x='40' y='290' width='160' height='35' fill='#0a0f18' rx='3' />
        <rect x='50' y='280' width='140' height='15' fill='#0d1420' rx='2' />

        {/* Main monument body - angel statue style */}
        <g className='transition-all duration-300 group-hover:drop-shadow-[0_0_15px_rgba(200,220,255,0.3)]'>
          {/* Body/robe */}
          <path
            d={`
              M70 280
              L70 180
              Q70 160 85 150
              L85 140
              Q70 130 70 110
              L70 100
              Q70 85 95 80
              L95 75
              Q80 70 80 55
              Q80 35 120 35
              Q160 35 160 55
              Q160 70 145 75
              L145 80
              Q170 85 170 100
              L170 110
              Q170 130 155 140
              L155 150
              Q170 160 170 180
              L170 280
              Z
            `}
            fill='#0a0f18'
          />

          {/* Head */}
          <circle cx='120' cy='55' r='25' fill='#0a0f18' />

          {/* Wings - left */}
          <path
            d={`
              M70 140
              Q30 120 20 80
              Q25 100 40 110
              Q20 90 15 60
              Q25 85 45 100
              Q30 75 25 50
              Q40 80 55 100
              Q50 85 50 70
              Q55 90 65 110
              L70 130
            `}
            fill='#0a0f18'
          />

          {/* Wings - right */}
          <path
            d={`
              M170 140
              Q210 120 220 80
              Q215 100 200 110
              Q220 90 225 60
              Q215 85 195 100
              Q210 75 215 50
              Q200 80 185 100
              Q190 85 190 70
              Q185 90 175 110
              L170 130
            `}
            fill='#0a0f18'
          />

          {/* Halo */}
          <ellipse
            cx='120'
            cy='22'
            rx='18'
            ry='6'
            fill='none'
            stroke='#1e293b'
            strokeWidth='3'
          />

          {/* Praying hands */}
          <path
            d={`
              M105 180
              Q120 165 135 180
              L130 200
              Q120 190 110 200
              Z
            `}
            fill='#0d1420'
          />

          {/* Edge highlight on hover */}
          <path
            d={`
              M70 280 L70 180 Q70 160 85 150 L85 140
              Q70 130 70 110 L70 100 Q70 85 95 80 L95 75
              Q80 70 80 55 Q80 35 120 35
            `}
            fill='none'
            stroke='url(#edgeLight)'
            strokeWidth='2'
            className='opacity-0 transition-opacity duration-300 group-hover:opacity-100'
          />
        </g>

        {/* Inscription plate */}
        <rect x='80' y='220' width='80' height='50' rx='3' fill='#0d1420' />

        {/* R.I.P. text */}
        <text
          x='120'
          y='240'
          textAnchor='middle'
          className='fill-zinc-600 font-serif text-[12px]'
        >
          R.I.P.
        </text>

        {/* Title */}
        <text
          x='120'
          y='258'
          textAnchor='middle'
          className='fill-zinc-500 text-[11px] font-medium'
        >
          {tombstone.title.length > 14
            ? tombstone.title.slice(0, 14) + '...'
            : tombstone.title}
        </text>

        {/* Flowers at base */}
        <g className='opacity-80'>
          <circle cx='55' cy='295' r='6' fill='#be185d' />
          <circle cx='48' cy='290' r='4' fill='#db2777' />
          <circle cx='62' cy='290' r='5' fill='#ec4899' />

          <circle cx='185' cy='295' r='6' fill='#be185d' />
          <circle cx='192' cy='290' r='4' fill='#db2777' />
          <circle cx='178' cy='290' r='5' fill='#ec4899' />
        </g>

        {/* Grass tufts */}
        <path
          d='M30 320 Q35 305 40 320 M50 320 Q55 300 60 320 M180 320 Q185 302 190 320 M200 320 Q205 308 210 320'
          stroke='#0a1628'
          strokeWidth='3'
          fill='none'
        />
      </svg>

      {/* Info panel */}
      <div className='mt-6 text-center'>
        {tombstone.isAscended && (
          <motion.div
            className='mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5'
            animate={{
              boxShadow: [
                '0 0 10px rgba(251,191,36,0.2)',
                '0 0 20px rgba(251,191,36,0.4)',
                '0 0 10px rgba(251,191,36,0.2)'
              ]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <Sparkles className='h-4 w-4 text-amber-400' />
            <span className='text-sm font-medium text-amber-400'>Ascended</span>
          </motion.div>
        )}

        <p className='mx-auto mb-3 line-clamp-2 max-w-sm text-sm leading-relaxed text-zinc-400'>
          "{tombstone.story}"
        </p>

        <div className='flex items-center justify-center gap-4 text-sm text-zinc-500'>
          <span className='flex items-center gap-1.5'>
            <Flower2 className='h-4 w-4 text-pink-400' />
            <span className='font-medium'>{tombstone.respectCount}</span>
          </span>
          <span className='text-zinc-600'>•</span>
          <span>{formattedDate}</span>
          <span className='text-zinc-600'>•</span>
          <span className='text-zinc-400'>by {tombstone.anonymousName}</span>
        </div>
      </div>

      {/* Floating particles for ascended */}
      {tombstone.isAscended && (
        <div className='pointer-events-none absolute inset-0'>
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className='absolute h-1.5 w-1.5 rounded-full bg-amber-400/80'
              style={{
                left: `${30 + i * 6}%`,
                bottom: '40%'
              }}
              animate={{
                y: [-30, -100],
                opacity: [0, 1, 0],
                scale: [0.5, 1, 0.3]
              }}
              transition={{
                duration: 3 + i * 0.2,
                repeat: Infinity,
                delay: i * 0.3,
                ease: 'easeOut'
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
