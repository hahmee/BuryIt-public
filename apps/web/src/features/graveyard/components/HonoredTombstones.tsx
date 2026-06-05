'use client';

import { motion } from 'motion/react';
import { Flower2, Sparkles, Crown } from 'lucide-react';
import type { Tombstone } from '../types';
import { formatTitle } from '@/lib/utils';

interface HonoredTombstonesProps {
  tombstones: Tombstone[];
  onTombstoneClick: (tombstone: Tombstone) => void;
}

export function HonoredTombstones({
  tombstones,
  onTombstoneClick
}: HonoredTombstonesProps) {
  // Take top 3
  const top3 = tombstones.slice(0, 3);

  return (
    <div className='flex flex-col items-center gap-8 md:flex-row md:items-end md:justify-center md:gap-12'>
      {/* 2nd place - left */}
      {top3[1] && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className='order-2 md:order-1'
        >
          <HonoredCard
            tombstone={top3[1]}
            rank={2}
            onClick={() => onTombstoneClick(top3[1])}
          />
        </motion.div>
      )}

      {/* 1st place - center (larger) */}
      {top3[0] && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0 }}
          className='order-1 md:order-2'
        >
          <HonoredCard
            tombstone={top3[0]}
            rank={1}
            onClick={() => onTombstoneClick(top3[0])}
            featured
          />
        </motion.div>
      )}

      {/* 3rd place - right */}
      {top3[2] && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className='order-3'
        >
          <HonoredCard
            tombstone={top3[2]}
            rank={3}
            onClick={() => onTombstoneClick(top3[2])}
          />
        </motion.div>
      )}
    </div>
  );
}

interface HonoredCardProps {
  tombstone: Tombstone;
  rank: 1 | 2 | 3;
  onClick: () => void;
  featured?: boolean;
}

function HonoredCard({ tombstone, rank, onClick, featured }: HonoredCardProps) {
  const formattedDate = new Date(tombstone.deathDate).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  const rankColors = {
    1: {
      bg: 'from-amber-500/20 to-amber-600/10',
      border: 'border-amber-500/40',
      text: 'text-amber-400',
      glow: 'rgba(251,191,36,0.3)'
    },
    2: {
      bg: 'from-zinc-400/20 to-zinc-500/10',
      border: 'border-zinc-400/40',
      text: 'text-zinc-300',
      glow: 'rgba(161,161,170,0.2)'
    },
    3: {
      bg: 'from-orange-600/20 to-orange-700/10',
      border: 'border-orange-600/40',
      text: 'text-orange-400',
      glow: 'rgba(234,88,12,0.2)'
    }
  };

  const colors = rankColors[rank];
  const size = featured ? 'w-72 md:w-80' : 'w-64 md:w-72';

  return (
    <motion.div
      className={`group relative cursor-pointer ${size}`}
      onClick={onClick}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Glow effect */}
      <motion.div
        className='pointer-events-none absolute -inset-4 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100'
        style={{
          background: `radial-gradient(ellipse at center, ${colors.glow} 0%, transparent 70%)`
        }}
      />

      {/* Card */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-b ${colors.bg} ${colors.border} backdrop-blur-sm`}
      >
        {/* Rank badge */}
        <div className='absolute top-3 left-3 z-10'>
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${
              rank === 1
                ? 'bg-amber-500/30'
                : rank === 2
                  ? 'bg-zinc-500/30'
                  : 'bg-orange-600/30'
            }`}
          >
            {rank === 1 && <Crown className='h-4 w-4 text-amber-400' />}
            <span className={`text-sm font-bold ${colors.text}`}>#{rank}</span>
          </div>
        </div>

        {/* Ascended badge */}
        {tombstone.isAscended && (
          <div className='absolute top-3 right-3 z-10'>
            <div className='flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-1'>
              <Sparkles className='h-3 w-3 text-amber-400' />
              <span className='text-xs text-amber-400'>Ascended</span>
            </div>
          </div>
        )}

        {/* Tombstone visual */}
        <div className='relative flex justify-center pt-12 pb-4'>
          <TombstoneVisual
            tombstone={tombstone}
            rank={rank}
            featured={featured}
          />
        </div>

        {/* Content */}
        <div className='px-4 pb-4'>
          {/* Title */}
          <h3
            className={`mb-2 text-center font-bold text-white ${
              featured ? 'text-lg' : 'text-base'
            }`}
          >
            {formatTitle(tombstone.title)}
          </h3>

          {/* Story preview */}
          <p className='mb-3 line-clamp-2 text-center text-sm text-zinc-400'>
            "{tombstone.story}"
          </p>

          {/* Meta info */}
          <div className='flex items-center justify-center gap-3 text-xs text-zinc-500'>
            <span className='flex items-center gap-1'>
              <Flower2 className='h-3.5 w-3.5 text-pink-400' />
              <span className='font-medium text-pink-300'>
                {tombstone.respectCount}
              </span>
            </span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>

          {/* Hashtags */}
          {tombstone.hashtags.length > 0 && (
            <div className='mt-2 flex flex-wrap justify-center gap-1'>
              {tombstone.hashtags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className='text-brand-secondary/70 rounded-full bg-zinc-800/50 px-2 py-0.5 text-xs'
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

type TombstoneVariant = 'cross' | 'arch' | 'rectangle';

function getVariant(id: string): TombstoneVariant {
  const variants: TombstoneVariant[] = ['cross', 'arch', 'rectangle'];
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return variants[hash % variants.length];
}

// Simple tombstone visuals matching the graveyard style
function SimpleTombstone({
  title,
  isAscended,
  variant
}: {
  title: string;
  isAscended: boolean;
  variant: TombstoneVariant;
}) {
  if (variant === 'cross') {
    return (
      <svg viewBox='0 0 80 120' className='h-full w-full'>
        <rect x='15' y='100' width='50' height='20' fill='#3f3f46' rx='2' />
        <rect x='28' y='20' width='24' height='80' fill='#52525b' rx='2' />
        <rect x='10' y='35' width='60' height='18' fill='#52525b' rx='2' />
        <rect x='28' y='35' width='24' height='18' fill='#52525b' />
        <text
          x='40'
          y='75'
          textAnchor='middle'
          fill='#a1a1aa'
          fontSize='8'
          fontFamily='serif'
        >
          R.I.P.
        </text>
        <text
          x='40'
          y='88'
          textAnchor='middle'
          fill='#71717a'
          fontSize='6'
          fontFamily='sans-serif'
        >
          {title.length > 12 ? title.slice(0, 12) + '...' : title}
        </text>
        {isAscended && (
          <circle cx='40' cy='28' r='4' fill='#fbbf24' opacity='0.8' />
        )}
      </svg>
    );
  }

  if (variant === 'arch') {
    return (
      <svg viewBox='0 0 80 120' className='h-full w-full'>
        <path
          d='M15 120 L15 40 Q15 15 40 15 Q65 15 65 40 L65 120 Z'
          fill='#52525b'
        />
        <path
          d='M22 115 L22 45 Q22 25 40 25 Q58 25 58 45 L58 115 Z'
          fill='#3f3f46'
        />
        <text
          x='40'
          y='55'
          textAnchor='middle'
          fill='#a1a1aa'
          fontSize='10'
          fontFamily='serif'
        >
          R.I.P.
        </text>
        <text
          x='40'
          y='75'
          textAnchor='middle'
          fill='#71717a'
          fontSize='7'
          fontFamily='sans-serif'
        >
          {title.length > 10 ? title.slice(0, 10) + '...' : title}
        </text>
        <line
          x1='28'
          y1='85'
          x2='52'
          y2='85'
          stroke='#52525b'
          strokeWidth='1'
        />
        {isAscended && (
          <circle cx='40' cy='38' r='5' fill='#fbbf24' opacity='0.8' />
        )}
      </svg>
    );
  }

  // rectangle
  return (
    <svg viewBox='0 0 80 120' className='h-full w-full'>
      <rect x='10' y='105' width='60' height='15' fill='#3f3f46' rx='2' />
      <rect x='15' y='25' width='50' height='80' fill='#52525b' rx='3' />
      <rect x='15' y='25' width='50' height='8' fill='#71717a' rx='3' />
      <rect
        x='20'
        y='38'
        width='40'
        height='60'
        fill='none'
        stroke='#3f3f46'
        strokeWidth='2'
        rx='2'
      />
      <text
        x='40'
        y='58'
        textAnchor='middle'
        fill='#a1a1aa'
        fontSize='9'
        fontFamily='serif'
      >
        R.I.P.
      </text>
      <text
        x='40'
        y='75'
        textAnchor='middle'
        fill='#71717a'
        fontSize='6'
        fontFamily='sans-serif'
      >
        {title.length > 12 ? title.slice(0, 12) + '...' : title}
      </text>
      {isAscended && (
        <rect
          x='32'
          y='42'
          width='16'
          height='8'
          fill='#fbbf24'
          opacity='0.8'
          rx='1'
        />
      )}
    </svg>
  );
}

// Tombstone visual for honored cards
function TombstoneVisual({
  tombstone,
  rank,
  featured
}: {
  tombstone: Tombstone;
  rank: 1 | 2 | 3;
  featured?: boolean;
}) {
  const height = featured ? 'h-40' : 'h-32';
  const width = featured ? 'w-28' : 'w-24';
  const variant = getVariant(tombstone.id);

  const glowColor =
    rank === 1
      ? 'rgba(251,191,36,0.4)'
      : rank === 2
        ? 'rgba(161,161,170,0.3)'
        : 'rgba(234,88,12,0.3)';

  return (
    <div className={`relative ${height} ${width}`}>
      {/* Glow behind tombstone */}
      <motion.div
        className='absolute inset-0'
        animate={{
          opacity: [0.5, 0.8, 0.5]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        style={{
          background: `radial-gradient(ellipse 100% 80% at 50% 80%, ${glowColor} 0%, transparent 60%)`,
          filter: 'blur(10px)'
        }}
      />
      <div className='relative h-full w-full drop-shadow-xl'>
        <SimpleTombstone
          title={tombstone.title}
          isAscended={tombstone.isAscended}
          variant={variant}
        />
      </div>
    </div>
  );
}
