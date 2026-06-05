'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CategoryIcon } from '@/components/ui/category-icon';

// Category data with English descriptions
const SHOWCASE_CATEGORIES = [
  {
    id: 'relationships',
    label: 'Relationships',
    icon: 'HeartBreak',
    description: 'Breakups, rejections, friendships'
  },
  {
    id: 'fails',
    label: 'Fails',
    icon: 'Skull',
    description: 'Diets, exams, interviews, burnout'
  },
  {
    id: 'cringe',
    label: 'Cringe',
    icon: 'SmileyNervous',
    description: 'Embarrassing moments, mistakes'
  },
  {
    id: 'regrets',
    label: 'Regrets',
    icon: 'SmileySad',
    description: 'Missed chances, should haves'
  },
  {
    id: 'secrets',
    label: 'Secrets',
    icon: 'Lock',
    description: 'Things no one knows, confessions'
  },
  {
    id: 'dreams',
    label: 'Dreams',
    icon: 'Star',
    description: 'Abandoned dreams, changed goals'
  },
  {
    id: 'old-me',
    label: 'Old Me',
    icon: 'Butterfly',
    description: 'Old habits, past identities'
  },
  {
    id: 'loss',
    label: 'Loss',
    icon: 'Flame',
    description: 'Goodbyes, things lost forever'
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'DotsThree',
    description: 'Everything else'
  }
] as const;

export function CategoryShowcase() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className='relative border-t border-zinc-800/50 py-16 sm:py-24'>
      <div className='mx-auto max-w-4xl px-4'>
        {/* Section Header */}
        <div className='mb-10 text-center'>
          <h2
            className={`text-2xl font-bold text-white transition-all duration-700 sm:text-3xl md:text-4xl ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            What can you bury?
          </h2>
          <p
            className={`mt-3 text-zinc-500 transition-all delay-100 duration-700 ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            Everyone has something. Here are some ideas.
          </p>
        </div>

        {/* Category Grid - 3x3 */}
        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4'>
          {SHOWCASE_CATEGORIES.map((category, index) => (
            <Link
              key={category.id}
              href={`/bury?category=${category.id}`}
              className={`group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-all duration-500 hover:-translate-y-1 hover:border-zinc-700 hover:bg-zinc-900 hover:shadow-lg hover:shadow-black/20 sm:p-5 ${
                isVisible
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-8 opacity-0'
              }`}
              style={{
                transitionDelay: `${150 + index * 50}ms`
              }}
            >
              {/* Icon */}
              <div className='mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800/50 transition-colors group-hover:bg-zinc-800 sm:h-12 sm:w-12'>
                <CategoryIcon
                  name={category.icon}
                  size={24}
                  className='text-zinc-400 transition-colors group-hover:text-white'
                />
              </div>

              {/* Label */}
              <h3 className='font-semibold text-white'>{category.label}</h3>

              {/* Description */}
              <p className='mt-1 text-xs text-zinc-500 sm:text-sm'>
                {category.description}
              </p>

              {/* Hover Arrow */}
              <div className='absolute top-4 right-4 text-zinc-700 opacity-0 transition-all group-hover:text-zinc-500 group-hover:opacity-100'>
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <path d='M7 17L17 7M17 7H7M17 7V17' />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
