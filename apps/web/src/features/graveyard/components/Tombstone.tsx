'use client';

import { motion } from 'motion/react';
import { Flower2, Sparkles } from 'lucide-react';
import type { Tombstone as TombstoneType } from '../types';
import { formatTitle } from '@/lib/utils';

interface TombstoneProps {
  tombstone: TombstoneType;
  style?: React.CSSProperties;
  onClick: () => void;
}

type TombstoneVariant = 'cross' | 'arch' | 'rectangle';

// Deterministic "random" based on id
function getVariant(id: string): TombstoneVariant {
  const variants: TombstoneVariant[] = ['cross', 'arch', 'rectangle'];
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return variants[hash % variants.length];
}

function getRotation(id: string): number {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (hash % 11) - 5; // -5 to 5 degrees
}

// Cross-shaped tombstone
function CrossTombstone({
  title,
  isAscended
}: {
  title: string;
  isAscended: boolean;
}) {
  return (
    <svg viewBox='0 0 80 120' className='h-full w-full'>
      {/* Base */}
      <rect x='15' y='100' width='50' height='20' fill='#3f3f46' rx='2' />
      {/* Vertical */}
      <rect x='28' y='20' width='24' height='80' fill='#52525b' rx='2' />
      {/* Horizontal */}
      <rect x='10' y='35' width='60' height='18' fill='#52525b' rx='2' />
      {/* Cross center */}
      <rect x='28' y='35' width='24' height='18' fill='#52525b' />
      {/* Text */}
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
      {/* Title (truncated) */}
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

// Arch-shaped tombstone
function ArchTombstone({
  title,
  isAscended
}: {
  title: string;
  isAscended: boolean;
}) {
  return (
    <svg viewBox='0 0 80 120' className='h-full w-full'>
      {/* Main body with arch */}
      <path
        d='M15 120 L15 40 Q15 15 40 15 Q65 15 65 40 L65 120 Z'
        fill='#52525b'
      />
      {/* Inner detail */}
      <path
        d='M22 115 L22 45 Q22 25 40 25 Q58 25 58 45 L58 115 Z'
        fill='#3f3f46'
      />
      {/* Text */}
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
      {/* Title */}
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
      {/* Decorative line */}
      <line x1='28' y1='85' x2='52' y2='85' stroke='#52525b' strokeWidth='1' />
      {isAscended && (
        <circle cx='40' cy='38' r='5' fill='#fbbf24' opacity='0.8' />
      )}
    </svg>
  );
}

// Rectangle tombstone
function RectangleTombstone({
  title,
  isAscended
}: {
  title: string;
  isAscended: boolean;
}) {
  return (
    <svg viewBox='0 0 80 120' className='h-full w-full'>
      {/* Base */}
      <rect x='10' y='105' width='60' height='15' fill='#3f3f46' rx='2' />
      {/* Main stone */}
      <rect x='15' y='25' width='50' height='80' fill='#52525b' rx='3' />
      {/* Top detail */}
      <rect x='15' y='25' width='50' height='8' fill='#71717a' rx='3' />
      {/* Inner frame */}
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
      {/* Text */}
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
      {/* Title */}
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

export function Tombstone({ tombstone, style, onClick }: TombstoneProps) {
  const variant = getVariant(tombstone.id);
  const rotation = getRotation(tombstone.id);

  const renderTombstone = () => {
    switch (variant) {
      case 'cross':
        return (
          <CrossTombstone
            title={tombstone.title}
            isAscended={tombstone.isAscended}
          />
        );
      case 'arch':
        return (
          <ArchTombstone
            title={tombstone.title}
            isAscended={tombstone.isAscended}
          />
        );
      case 'rectangle':
        return (
          <RectangleTombstone
            title={tombstone.title}
            isAscended={tombstone.isAscended}
          />
        );
    }
  };

  return (
    <motion.div
      className='group absolute cursor-pointer'
      style={{
        ...style,
        transform: `rotate(${rotation}deg)`
      }}
      onClick={onClick}
      whileHover={{
        y: -10,
        scale: 1.05,
        filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.2))'
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Tombstone SVG */}
      <div className='h-28 w-20 md:h-32 md:w-24'>{renderTombstone()}</div>

      {/* Hover tooltip */}
      <div className='pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 opacity-0 transition-opacity group-hover:opacity-100'>
        <div className='max-w-[200px] min-w-[150px] rounded-lg border border-zinc-700 bg-zinc-900/95 px-3 py-2'>
          <p className='truncate text-sm font-medium text-white'>
            {formatTitle(tombstone.title)}
          </p>
          <div className='mt-1 flex items-center gap-2 text-xs text-zinc-400'>
            <span className='flex items-center gap-1'>
              <Flower2 className='h-3 w-3' />
              {tombstone.respectCount}
            </span>
            {tombstone.isAscended && (
              <span className='flex items-center gap-1 text-amber-400'>
                <Sparkles className='h-3 w-3' />
                Ascended
              </span>
            )}
          </div>
          <div className='mt-1 flex flex-wrap gap-1'>
            {tombstone.hashtags.slice(0, 2).map((tag) => (
              <span key={tag} className='text-xs text-zinc-500'>
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Ascended glow effect */}
      {tombstone.isAscended && (
        <div className='pointer-events-none absolute inset-0'>
          <div
            className='absolute inset-0 animate-pulse'
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0.3) 0%, transparent 70%)',
              filter: 'blur(10px)'
            }}
          />
        </div>
      )}
    </motion.div>
  );
}
