'use client';

import Link from 'next/link';
import { Flower2, Sparkles, Crown, MessageCircle } from 'lucide-react';
import type { FeaturedTombstone } from './FeaturedSection';
import { formatTitle } from '@/lib/utils';

interface SimpleFeaturedProps {
  tombstones: FeaturedTombstone[];
}

export function SimpleFeatured({ tombstones }: SimpleFeaturedProps) {
  // Already sorted by API, just take top 3
  const top3 = tombstones.slice(0, 3);

  // Don't render section if no data
  if (top3.length === 0) {
    return null;
  }

  return (
    <section className='relative py-16 sm:py-24'>
      <div className='mx-auto max-w-6xl px-4'>
        {/* Section header */}
        <div className='mb-12 text-center'>
          <div className='animate-fade-in mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2'>
            <Crown className='h-4 w-4 text-amber-400' />
            <span className='text-sm font-medium text-amber-400'>
              Most Honored
            </span>
          </div>
          <h2 className='animate-fade-in-up text-2xl font-bold text-white sm:text-3xl md:text-4xl'>
            From Graves to Stars
          </h2>
          <p className='animate-fade-in-up animation-delay-100 mt-3 text-zinc-500'>
            The most respected stories on their way to the cosmos
          </p>
        </div>

        {/* Cards grid */}
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {top3.map((tombstone, index) => (
            <FeaturedCard
              key={tombstone.id}
              tombstone={tombstone}
              rank={index + 1}
              delay={index * 100}
            />
          ))}
        </div>

        {/* View more link */}
        <div className='mt-10 text-center'>
          <Link
            href='/hall-of-fame'
            className='text-sm text-zinc-500 transition-colors hover:text-amber-400'
          >
            View Hall of Fame →
          </Link>
        </div>
      </div>

      {/* CSS animations */}
      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes card-fade-in {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        .animation-delay-100 {
          animation-delay: 0.1s;
          opacity: 0;
        }
      `}</style>
    </section>
  );
}

interface FeaturedCardProps {
  tombstone: FeaturedTombstone;
  rank: number;
  delay?: number;
}

function FeaturedCard({ tombstone, rank, delay = 0 }: FeaturedCardProps) {
  const rankColors = {
    1: 'from-amber-500 to-yellow-500 text-amber-900',
    2: 'from-zinc-300 to-zinc-400 text-zinc-800',
    3: 'from-amber-700 to-amber-800 text-amber-100'
  };

  return (
    <Link
      href={`/grave/${tombstone.id}`}
      className='group relative block overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700 hover:bg-zinc-900 hover:shadow-lg hover:shadow-zinc-900/50'
      style={{
        animation: `card-fade-in 0.5s ease-out ${delay}ms forwards`,
        opacity: 0
      }}
    >
      {/* Rank badge */}
      <div
        className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${rankColors[rank as keyof typeof rankColors] || 'from-zinc-600 to-zinc-700 text-zinc-300'}`}
      >
        <span className='text-sm font-bold'>{rank}</span>
      </div>

      {/* Content */}
      <div className='pr-10'>
        <h3 className='mb-2 text-lg font-semibold text-white transition-colors group-hover:text-amber-400'>
          {formatTitle(tombstone.title)}
        </h3>
        <p className='mb-3 line-clamp-2 text-sm text-zinc-500'>
          &ldquo;{tombstone.story}&rdquo;
        </p>

        {/* Meta info */}
        <div className='mb-3 flex items-center gap-2 text-xs text-zinc-600'>
          <span>by {tombstone.anonymousName}</span>
          <span>·</span>
          <span>
            {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric'
            })}
          </span>
        </div>

        {/* Hashtags */}
        {tombstone.hashtags && tombstone.hashtags.length > 0 && (
          <div className='mb-4 flex flex-wrap gap-1'>
            {tombstone.hashtags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className='rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-500'
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-1.5'>
            <Flower2 className='h-4 w-4 text-pink-400' />
            <span className='text-sm font-medium text-pink-400'>
              {(tombstone.respectCount ?? 0).toLocaleString()}
            </span>
          </div>
          <div className='flex items-center gap-1.5 text-zinc-600'>
            <MessageCircle className='h-4 w-4' />
            <span className='text-sm'>{tombstone.commentCount ?? 0}</span>
          </div>
          {tombstone.isAscended && (
            <div className='flex items-center gap-1 text-amber-400'>
              <Sparkles className='h-3.5 w-3.5' />
              <span className='text-xs font-medium'>Ascended</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
