'use client';

import Link from 'next/link';
import { MapPin } from 'lucide-react';
import type { HashtagItem } from '../types';

const COUNTRIES = [
  'South Korea',
  'United States',
  'Japan',
  'United Kingdom',
  'Germany',
  'France',
  'Canada',
  'Australia'
];

interface LocationTabProps {
  hashtags: HashtagItem[];
  fetching: boolean;
  selectedCountry: string;
  onCountryChange: (country: string) => void;
}

export function LocationTab({
  hashtags,
  fetching,
  selectedCountry,
  onCountryChange
}: LocationTabProps) {
  return (
    <div>
      {/* 국가 선택 - 가로 스크롤 */}
      <div className='scrollbar-hide mb-4 flex gap-2 overflow-x-auto pb-2'>
        {COUNTRIES.map((country) => (
          <button
            key={country}
            onClick={() => onCountryChange(country)}
            className={`flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedCountry === country
                ? 'bg-white text-black'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50'
            }`}
          >
            {country}
          </button>
        ))}
      </div>

      <p className='mb-4 text-xs text-zinc-600'>
        <MapPin className='mr-1 inline h-3 w-3' />
        Trending in {selectedCountry}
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
                <p className='text-xs text-zinc-600'>{item.count} burials</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className='py-8 text-center text-zinc-500'>
          No trending hashtags in {selectedCountry} yet
        </p>
      )}
    </div>
  );
}
