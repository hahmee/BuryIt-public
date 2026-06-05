'use client';

import Link from 'next/link';
import { Hash, Search } from 'lucide-react';

interface SearchResultsProps {
  searchQuery: string;
  searchResults: string[];
  fetching: boolean;
}

export function SearchResults({
  searchQuery,
  searchResults,
  fetching
}: SearchResultsProps) {
  return (
    <div>
      <h2 className='mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-400'>
        <Search className='h-4 w-4' />
        Search Results
      </h2>

      {fetching ? (
        <div className='space-y-2'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className='h-12 animate-pulse rounded-lg bg-zinc-800/50'
            />
          ))}
        </div>
      ) : searchResults.length > 0 ? (
        <div className='space-y-2'>
          {searchResults.map((tag: string) => (
            <Link
              key={tag}
              href={`/?tag=${tag}`}
              className='flex items-center gap-3 rounded-lg border border-zinc-800/50 bg-zinc-900/30 px-4 py-3 transition-colors hover:bg-zinc-800/50'
            >
              <Hash className='h-5 w-5 text-zinc-500' />
              <span className='text-white'>#{tag}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className='py-8 text-center text-zinc-500'>
          No hashtags found for "{searchQuery}"
        </p>
      )}
    </div>
  );
}
