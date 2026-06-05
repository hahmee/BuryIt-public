'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flower2, Skull } from 'lucide-react';
import { CategoryIcon } from '@/components/ui/category-icon';
import { formatTitle } from '@/lib/utils';

// Hardcoded example tombstones for landing page
const EXAMPLE_TOMBSTONES = [
  {
    id: '1',
    title: 'My 2024 Diet Plan',
    story:
      'Started January 1st. Ended January 3rd. The gym membership is still charging me.',
    category: 'fails',
    categoryIcon: 'Skull',
    respectCount: 1243,
    date: 'Jan 1 - Jan 3, 2024',
    hashtags: ['diet', 'newyear', 'rip']
  },
  {
    id: '2',
    title: 'That Drunk Text to My Ex',
    story: 'Sent at 2am. 47 typos. She replied "who is this?" I died inside.',
    category: 'cringe',
    categoryIcon: 'SmileyNervous',
    respectCount: 2847,
    date: 'Oct 15, 2024',
    hashtags: ['cringe', 'ex', 'drunk']
  },
  {
    id: '3',
    title: 'My Side Project',
    story:
      'Day 1: This will change everything. Day 7: Added a button. Day 14: What was I building again?',
    category: 'fails',
    categoryIcon: 'Skull',
    respectCount: 1834,
    date: 'Every weekend, 2024',
    hashtags: ['sideproject', 'coding', 'abandoned']
  }
];

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

export function ExampleTombstones() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className='relative border-t border-zinc-800/50 py-16 sm:py-24'>
      <div className='mx-auto max-w-4xl px-4'>
        {/* Section Header */}
        <div className='mb-10 text-center'>
          <p
            className={`mb-2 text-sm font-medium text-zinc-500 transition-all duration-700 ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            Things worth burying
          </p>
          <h2
            className={`text-2xl font-bold text-white transition-all delay-100 duration-700 sm:text-3xl ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            What people are burying
          </h2>
        </div>

        {/* Example Cards Grid */}
        <div className='grid gap-4 sm:grid-cols-3'>
          {EXAMPLE_TOMBSTONES.map((tombstone, index) => (
            <div
              key={tombstone.id}
              className={`group relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 p-5 transition-all duration-500 hover:-translate-y-1 hover:border-zinc-700 hover:shadow-xl hover:shadow-black/30 ${
                isVisible
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-8 opacity-0'
              }`}
              style={{ transitionDelay: `${200 + index * 100}ms` }}
            >
              {/* Category Badge */}
              <div className='mb-3 flex items-center gap-2'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800/80'>
                  <CategoryIcon
                    name={tombstone.categoryIcon}
                    size={18}
                    className='text-zinc-400'
                  />
                </div>
                <span className='text-xs font-medium text-zinc-500'>
                  {tombstone.category}
                </span>
              </div>

              {/* Title */}
              <h3 className='mb-2 text-lg font-bold text-white'>
                {formatTitle(tombstone.title)}
              </h3>

              {/* Date */}
              <p className='mb-3 text-xs text-zinc-600'>
                <Skull className='mr-1 inline h-3 w-3' />
                {tombstone.date}
              </p>

              {/* Story */}
              <p className='mb-4 line-clamp-3 text-sm leading-relaxed text-zinc-400'>
                "{tombstone.story}"
              </p>

              {/* Hashtags */}
              <div className='mb-4 flex flex-wrap gap-1.5'>
                {tombstone.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className='rounded-full bg-zinc-800/50 px-2 py-0.5 text-xs text-zinc-500'
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Respect Count */}
              <div className='flex items-center gap-1.5 text-pink-400'>
                <Flower2 className='h-4 w-4' />
                <span className='text-sm font-medium'>
                  {formatNumber(tombstone.respectCount)}
                </span>
                <span className='text-xs text-zinc-600'>respects</span>
              </div>

              {/* Decorative tombstone shape at bottom */}
              <div className='absolute -bottom-1 left-1/2 h-2 w-16 -translate-x-1/2 rounded-t-full bg-zinc-800/30' />
            </div>
          ))}
        </div>

        {/* Browse more link */}
        <div
          className={`mt-8 text-center transition-all delay-500 duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          <Link
            href='/'
            className='inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-white'
          >
            Browse more graves
            <svg
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            >
              <path d='M5 12h14M12 5l7 7-7 7' />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
