'use client';

import { motion } from 'motion/react';
import { useRef } from 'react';
import { Crown, Flower2, Sparkles } from 'lucide-react';
import type { Tombstone } from '../types';

// Minimal fields needed for featured display
export type FeaturedTombstone = Pick<
  Tombstone,
  | 'id'
  | 'title'
  | 'deathDate'
  | 'story'
  | 'hashtags'
  | 'anonymousName'
  | 'respectCount'
  | 'commentCount'
  | 'isAscended'
  | 'createdAt'
> & {
  ascensionStory?: string | null;
  ascendedAt?: string | null;
};

interface FeaturedSectionProps {
  tombstones: FeaturedTombstone[];
  onTombstoneClick: (tombstone: FeaturedTombstone) => void;
}

export function FeaturedSection({
  tombstones,
  onTombstoneClick
}: FeaturedSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const top5 = tombstones
    .sort((a, b) => b.respectCount - a.respectCount)
    .slice(0, 5);

  return (
    <section ref={containerRef} className='relative py-24 md:py-32'>
      {/* Ethereal background glow */}
      <div className='absolute inset-0 overflow-hidden'>
        <motion.div
          className='absolute top-1/2 left-1/2 h-[800px] w-[1200px] -translate-x-1/2 -translate-y-1/2'
          animate={{
            opacity: [0.1, 0.2, 0.1],
            scale: [1, 1.05, 1]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{
            background:
              'radial-gradient(ellipse, rgba(251,191,36,0.15) 0%, rgba(251,191,36,0.05) 40%, transparent 70%)',
            filter: 'blur(60px)'
          }}
        />
      </div>

      {/* Section header */}
      <motion.div
        className='relative mb-16 text-center md:mb-24'
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className='mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-4 py-2'
          whileHover={{ scale: 1.05 }}
        >
          <Crown className='h-4 w-4 text-amber-400' />
          <span className='text-sm font-medium text-amber-400/90'>
            Most Honored
          </span>
        </motion.div>

        <h2 className='text-3xl font-bold text-white md:text-5xl'>
          <span className='bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent'>
            Most Respected
          </span>
        </h2>
        <p className='mt-4 text-sm text-zinc-500 md:text-base'>
          Stories that touched thousands of souls
        </p>
      </motion.div>

      {/* Memorial tombstones - Arc arrangement */}
      <div className='relative mx-auto max-w-7xl px-4'>
        {/* Ground/platform effect */}
        <div className='absolute inset-x-0 bottom-0 h-24'>
          <div
            className='absolute inset-0'
            style={{
              background:
                'linear-gradient(to top, rgba(15,20,25,0.9) 0%, transparent 100%)'
            }}
          />
        </div>

        {/* Tombstones in arc formation */}
        <div className='relative flex items-end justify-center gap-2 md:gap-4 lg:gap-6'>
          {/* Position order: 4, 2, 1 (center), 3, 5 */}
          {[3, 1, 0, 2, 4].map((dataIndex, visualIndex) => {
            const tombstone = top5[dataIndex];
            if (!tombstone) return null;

            const rank = dataIndex + 1;
            const isCenter = visualIndex === 2;
            const isInner = visualIndex === 1 || visualIndex === 3;

            // Arc positioning
            const heightOffset = isCenter ? 0 : isInner ? 20 : 40;
            const scale = isCenter ? 1 : isInner ? 0.9 : 0.8;

            return (
              <motion.div
                key={tombstone.id}
                className='relative'
                style={{
                  marginBottom: heightOffset,
                  zIndex: isCenter ? 10 : isInner ? 5 : 1
                }}
                initial={{ opacity: 0, y: 80 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.8,
                  delay: visualIndex * 0.1
                }}
              >
                <HonorTombstone
                  tombstone={tombstone}
                  rank={rank as 1 | 2 | 3 | 4 | 5}
                  scale={scale}
                  onClick={() => onTombstoneClick(tombstone)}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Candles/flames at the base */}
        <div className='absolute inset-x-0 bottom-4 flex justify-center gap-16 md:gap-24'>
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className='relative'
              animate={{
                y: [0, -2, 0]
              }}
              transition={{
                duration: 1.5 + i * 0.2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              {/* Candle */}
              <div className='h-6 w-2 rounded-sm bg-gradient-to-b from-amber-100 to-amber-200' />
              {/* Flame */}
              <motion.div
                className='absolute -top-3 left-1/2 h-4 w-2 -translate-x-1/2'
                animate={{
                  scaleY: [1, 1.3, 1],
                  opacity: [0.8, 1, 0.8]
                }}
                transition={{
                  duration: 0.3 + i * 0.1,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                style={{
                  background:
                    'radial-gradient(ellipse 50% 100% at 50% 100%, #fbbf24 0%, #f59e0b 40%, transparent 100%)',
                  filter: 'blur(1px)'
                }}
              />
              {/* Flame glow */}
              <div
                className='absolute -top-2 left-1/2 h-6 w-6 -translate-x-1/2'
                style={{
                  background:
                    'radial-gradient(circle, rgba(251,191,36,0.4) 0%, transparent 70%)',
                  filter: 'blur(4px)'
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface HonorTombstoneProps {
  tombstone: FeaturedTombstone;
  rank: 1 | 2 | 3 | 4 | 5;
  scale: number;
  onClick: () => void;
}

function HonorTombstone({
  tombstone,
  rank,
  scale,
  onClick
}: HonorTombstoneProps) {
  const rankConfig = {
    1: {
      glowColor: 'rgba(251,191,36,0.6)',
      accentColor: '#fbbf24',
      medalColor: '#fbbf24',
      stoneGradient: ['#4a4a4a', '#3a3a3a', '#2a2a2a', '#1a1a1a']
    },
    2: {
      glowColor: 'rgba(192,192,192,0.5)',
      accentColor: '#c0c0c0',
      medalColor: '#c0c0c0',
      stoneGradient: ['#4a4a4a', '#3a3a3a', '#2a2a2a', '#1a1a1a']
    },
    3: {
      glowColor: 'rgba(205,127,50,0.5)',
      accentColor: '#cd7f32',
      medalColor: '#cd7f32',
      stoneGradient: ['#4a4a4a', '#3a3a3a', '#2a2a2a', '#1a1a1a']
    },
    4: {
      glowColor: 'rgba(100,100,120,0.4)',
      accentColor: '#6b7280',
      medalColor: '#6b7280',
      stoneGradient: ['#3a3a3a', '#2a2a2a', '#1a1a1a', '#0a0a0a']
    },
    5: {
      glowColor: 'rgba(100,100,120,0.3)',
      accentColor: '#6b7280',
      medalColor: '#6b7280',
      stoneGradient: ['#3a3a3a', '#2a2a2a', '#1a1a1a', '#0a0a0a']
    }
  };

  const config = rankConfig[rank];
  const baseWidth = rank === 1 ? 160 : rank <= 3 ? 140 : 120;
  const baseHeight = rank === 1 ? 220 : rank <= 3 ? 200 : 180;

  return (
    <motion.div
      className='group relative cursor-pointer'
      onClick={onClick}
      whileHover={{ y: -8, scale: scale * 1.05 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'bottom center'
      }}
    >
      {/* Ground glow */}
      <motion.div
        className='absolute -bottom-4 left-1/2 -translate-x-1/2'
        style={{
          width: baseWidth * 1.5,
          height: 40,
          background: `radial-gradient(ellipse 100% 100% at 50% 0%, ${config.glowColor} 0%, transparent 70%)`,
          filter: 'blur(12px)'
        }}
        animate={{
          opacity: [0.5, 0.8, 0.5]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />

      {/* Tombstone SVG */}
      <svg
        width={baseWidth}
        height={baseHeight}
        viewBox='0 0 120 180'
        className='relative drop-shadow-2xl'
      >
        <defs>
          <linearGradient
            id={`honor-stone-${tombstone.id}`}
            x1='0%'
            y1='0%'
            x2='100%'
            y2='100%'
          >
            {config.stoneGradient.map((color, i) => (
              <stop key={i} offset={`${i * 33}%`} stopColor={color} />
            ))}
          </linearGradient>
          <filter id={`honor-shadow-${tombstone.id}`}>
            <feDropShadow
              dx='3'
              dy='6'
              stdDeviation='5'
              floodColor='#000'
              floodOpacity='0.7'
            />
          </filter>
          <clipPath id={`honor-clip-${tombstone.id}`}>
            <path d='M10 175 L10 50 Q10 20 40 10 L60 5 L80 10 Q110 20 110 50 L110 175 Z' />
          </clipPath>
        </defs>

        {/* Ground shadow */}
        <ellipse cx='60' cy='172' rx='50' ry='8' fill='#080a0c' />

        {/* Base platform */}
        <rect
          x='5'
          y='160'
          width='110'
          height='16'
          rx='2'
          fill='#1a1a1a'
          filter={`url(#honor-shadow-${tombstone.id})`}
        />
        <rect x='5' y='160' width='110' height='2' fill='#2a2a2a' />

        {/* Main tombstone body */}
        <path
          d='M10 162 L10 50 Q10 20 40 10 L60 5 L80 10 Q110 20 110 50 L110 162 Z'
          fill={`url(#honor-stone-${tombstone.id})`}
          filter={`url(#honor-shadow-${tombstone.id})`}
        />

        {/* Inner carved area */}
        <path
          d='M18 155 L18 52 Q18 28 42 18 L60 13 L78 18 Q102 28 102 52 L102 155 Z'
          fill='#0d0d0d'
          opacity='0.6'
        />

        {/* Rank medal/emblem at top */}
        <g transform='translate(60, 35)'>
          {/* Medal background */}
          <circle r='18' fill={config.medalColor} opacity='0.2' />
          <circle
            r='14'
            fill='#0a0a0a'
            stroke={config.medalColor}
            strokeWidth='2'
          />
          {/* Rank number */}
          <text
            textAnchor='middle'
            y='6'
            fill={config.accentColor}
            fontSize='16'
            fontWeight='bold'
            fontFamily='serif'
          >
            {rank}
          </text>
        </g>

        {/* Crown for #1 */}
        {rank === 1 && (
          <g transform='translate(60, 8)'>
            <path
              d='M-10 8 L-8 0 L-4 5 L0 -2 L4 5 L8 0 L10 8 Z'
              fill='#fbbf24'
              stroke='#f59e0b'
              strokeWidth='0.5'
            />
          </g>
        )}

        {/* Decorative line */}
        <line
          x1='30'
          y1='60'
          x2='90'
          y2='60'
          stroke={config.accentColor}
          strokeWidth='1'
          opacity='0.5'
        />

        {/* Title area */}
        <foreignObject x='20' y='65' width='80' height='40'>
          <div className='flex h-full items-center justify-center px-1'>
            <p
              className='line-clamp-2 text-center text-[10px] leading-tight font-bold text-white'
              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
            >
              {tombstone.title}
            </p>
          </div>
        </foreignObject>

        {/* R.I.P. */}
        <text
          x='60'
          y='118'
          textAnchor='middle'
          fill='#6b7280'
          fontSize='8'
          fontFamily='serif'
          fontStyle='italic'
        >
          R.I.P.
        </text>

        {/* Death date */}
        <text
          x='60'
          y='132'
          textAnchor='middle'
          fill='#4b5563'
          fontSize='7'
          fontFamily='serif'
        >
          {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric'
          })}
        </text>

        {/* Decorative bottom line */}
        <line
          x1='35'
          y1='142'
          x2='85'
          y2='142'
          stroke='#2a2a2a'
          strokeWidth='1'
        />

        {/* Respect count */}
        <g transform='translate(60, 152)'>
          <Flower2
            x='-12'
            y='-6'
            width='10'
            height='10'
            className='text-pink-400'
          />
          <text x='4' y='2' fill='#f472b6' fontSize='9' fontWeight='bold'>
            {tombstone.respectCount}
          </text>
        </g>

        {/* Ascended glow effect */}
        {tombstone.isAscended && (
          <>
            <circle cx='60' cy='5' r='6' fill='#fbbf24' opacity='0.7'>
              <animate
                attributeName='opacity'
                values='0.5;1;0.5'
                dur='2s'
                repeatCount='indefinite'
              />
            </circle>
            <circle
              cx='60'
              cy='5'
              r='10'
              fill='none'
              stroke='#fbbf24'
              strokeWidth='1'
              opacity='0.3'
            >
              <animate
                attributeName='r'
                values='10;14;10'
                dur='2s'
                repeatCount='indefinite'
              />
            </circle>
          </>
        )}

        {/* Flowers at base */}
        <g opacity='0.9'>
          <circle cx='15' cy='167' r='3' fill='#db2777' />
          <circle cx='22' cy='165' r='2.5' fill='#ec4899' />
          <circle cx='12' cy='163' r='2' fill='#f472b6' />
          <circle cx='105' cy='167' r='3' fill='#db2777' />
          <circle cx='98' cy='165' r='2.5' fill='#ec4899' />
          <circle cx='108' cy='163' r='2' fill='#f472b6' />
        </g>
      </svg>

      {/* Ascended badge */}
      {tombstone.isAscended && (
        <motion.div
          className='absolute -top-2 left-1/2 -translate-x-1/2'
          animate={{
            y: [0, -3, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <div className='flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 backdrop-blur-sm'>
            <Sparkles className='h-3 w-3 text-amber-400' />
            <span className='text-[10px] font-medium text-amber-400'>
              Ascended
            </span>
          </div>
        </motion.div>
      )}

      {/* Hover info tooltip */}
      <motion.div className='pointer-events-none absolute -bottom-16 left-1/2 w-40 -translate-x-1/2 rounded-lg bg-zinc-900/95 p-2 text-center opacity-0 shadow-xl backdrop-blur-sm transition-opacity group-hover:opacity-100'>
        <p className='line-clamp-2 text-xs text-zinc-400'>
          "{tombstone.story}"
        </p>
        {tombstone.hashtags.length > 0 && (
          <div className='mt-1 flex flex-wrap justify-center gap-1'>
            {tombstone.hashtags.slice(0, 2).map((tag) => (
              <span key={tag} className='text-brand-secondary/70 text-[10px]'>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
