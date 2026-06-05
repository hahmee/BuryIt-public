'use client';

import { memo, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@urql/next';
import { Search, Hash, FileText, X } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SEARCH_QUERY } from '@/features/feed/api/queries';

interface SearchResult {
  hashtags: Array<{ tag: string; usageCount: number }>;
}

interface SearchBarProps {
  className?: string;
}

export const SearchBar = memo(function SearchBar({
  className
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 검색어 디바운스
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // GraphQL 쿼리
  const [{ data, fetching }] = useQuery({
    query: SEARCH_QUERY,
    variables: { query: debouncedQuery, hashtagLimit: 5, tombstoneLimit: 5 },
    pause: debouncedQuery.length < 2
  });

  const results: SearchResult | null = data?.search || null;
  const hasResults = results && results.hashtags.length > 0;
  const showDropdown = isOpen && debouncedQuery.length >= 2;

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // 키보드 단축키 처리
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K로 검색창 포커스
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      // ESC로 닫기
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelect = () => {
    setIsOpen(false);
    setQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?search=${encodeURIComponent(query.trim())}`);
      handleSelect();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-md ${className || ''}`}
    >
      <form onSubmit={handleSubmit}>
        <div className='relative'>
          <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500' />
          <input
            ref={inputRef}
            type='text'
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder='Search graves...'
            className='w-full rounded-full border border-zinc-800 bg-zinc-900/50 py-2 pr-10 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 focus:outline-none'
          />
          {query && (
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={() => {
                setQuery('');
                setDebouncedQuery('');
                inputRef.current?.focus();
              }}
              className='absolute top-1/2 right-3 h-6 w-6 -translate-y-1/2 text-zinc-500 hover:text-zinc-300'
            >
              <X className='h-4 w-4' />
            </Button>
          )}
        </div>
      </form>

      {/* Keyboard shortcut hint */}
      {!isOpen && !query && (
        <div className='pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center gap-1 text-xs text-zinc-600 sm:flex'>
          <kbd className='rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono'>
            {typeof navigator !== 'undefined' &&
            navigator.platform?.includes('Mac')
              ? 'Cmd'
              : 'Ctrl'}
          </kbd>
          <kbd className='rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 font-mono'>
            K
          </kbd>
        </div>
      )}

      {/* Dropdown Results */}
      {showDropdown && (
        <div className='absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/95 shadow-xl backdrop-blur-xl'>
          {fetching ? (
            <div className='p-4 text-center text-sm text-zinc-500'>
              Searching...
            </div>
          ) : hasResults ? (
            <div className='max-h-[400px] overflow-y-auto p-2'>
              {/* Hashtags */}
              {results.hashtags.map((hashtag) => (
                <Link
                  key={hashtag.tag}
                  href={`/?tag=${hashtag.tag}`}
                  onClick={handleSelect}
                  className='flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-zinc-800'
                >
                  <Hash className='h-4 w-4 text-purple-400' />
                  <span className='flex-1 text-sm text-white'>
                    #{hashtag.tag}
                  </span>
                  <span className='text-xs text-zinc-500'>
                    {hashtag.usageCount} graves
                  </span>
                </Link>
              ))}
            </div>
          ) : debouncedQuery.length >= 2 ? (
            <div className='p-4 text-center text-sm text-zinc-500'>
              No results found for "{debouncedQuery}"
            </div>
          ) : null}

          {/* View all results */}
          {hasResults && (
            <div className='border-t border-zinc-800 p-2'>
              <Button
                variant='ghost'
                onClick={() => {
                  router.push(`/?search=${encodeURIComponent(debouncedQuery)}`);
                  handleSelect();
                }}
                className='w-full text-purple-400'
              >
                <FileText className='h-4 w-4' />
                View all results for "{debouncedQuery}"
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
