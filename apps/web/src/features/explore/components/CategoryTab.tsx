'use client';

import Link from 'next/link';
import type { HashtagItem } from '../types';

interface CategoryTabProps {
  categories: string[];
  hashtags: HashtagItem[];
  fetching: boolean;
  selectedCategory: string | null;
  onCategoryChange: (category: string) => void;
}

export function CategoryTab({
  categories,
  hashtags,
  fetching,
  selectedCategory,
  onCategoryChange
}: CategoryTabProps) {
  return (
    <div>
      {/* 카테고리 선택 - 가로 스크롤 */}
      <div className='scrollbar-hide mb-4 flex gap-2 overflow-x-auto pb-2'>
        {categories.map((category: string) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-white text-black'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {selectedCategory ? (
        <>
          <p className='mb-4 text-xs text-zinc-600'>
            #{selectedCategory} related tags
          </p>

          {fetching ? (
            <div className='space-y-1'>
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className='h-16 animate-pulse rounded-xl bg-zinc-800/50'
                />
              ))}
            </div>
          ) : hashtags.length > 0 ? (
            <div className='space-y-1'>
              {hashtags.map((item, index) => (
                <Link
                  key={item.tag}
                  href={`/?tag=${item.tag}`}
                  className='flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-zinc-800/30'
                >
                  <span className='w-6 text-center text-sm text-zinc-600'>
                    {index + 1}
                  </span>
                  <div className='flex-1'>
                    <p className='font-medium text-white'>#{item.tag}</p>
                    <p className='text-xs text-zinc-600'>
                      {item.count} burials
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className='py-8 text-center text-zinc-500'>
              No hashtags in {selectedCategory} category yet
            </p>
          )}
        </>
      ) : (
        <p className='py-8 text-center text-zinc-500'>
          Select a category above
        </p>
      )}
    </div>
  );
}
