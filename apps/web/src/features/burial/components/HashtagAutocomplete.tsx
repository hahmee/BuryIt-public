'use client';

import { Hash } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useHashtagSearch } from '../hooks/useHashtagSearch';

interface HashtagAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (tag: string) => void;
  disabled?: boolean;
}

export function HashtagAutocomplete({
  value,
  onChange,
  onSelect,
  disabled
}: HashtagAutocompleteProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { suggestions, fetching, isActive } = useHashtagSearch({
    query: value
  });

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (value.trim()) {
        onSelect(value.trim().replace(/^#/, ''));
        onChange('');
        setShowDropdown(false);
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const handleSelect = (tag: string) => {
    onSelect(tag);
    onChange('');
    setShowDropdown(false);
  };

  const showSuggestions = showDropdown && isActive && suggestions.length > 0;

  return (
    <div ref={containerRef} className='relative flex items-center'>
      <Hash className='h-3 w-3 text-zinc-500' />
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShowDropdown(true);
        }}
        onFocus={() => setShowDropdown(true)}
        onKeyDown={handleKeyDown}
        placeholder='tag'
        disabled={disabled}
        className='w-20 bg-transparent text-xs text-zinc-400 placeholder:text-zinc-600 focus:outline-none disabled:opacity-50'
      />

      {/* 자동완성 드롭다운 */}
      {showSuggestions && (
        <div className='absolute top-full left-0 z-50 mt-1 min-w-[150px] rounded-lg border border-zinc-700 bg-zinc-900 py-1 shadow-xl'>
          {suggestions.map((tag) => (
            <Button
              key={tag}
              type='button'
              variant='ghost'
              onClick={() => handleSelect(tag)}
              className='h-auto w-full justify-start gap-2 rounded-none px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800'
            >
              <Hash className='h-3 w-3 text-zinc-500' />
              {tag}
            </Button>
          ))}
        </div>
      )}

      {/* 로딩 인디케이터 */}
      {fetching && isActive && (
        <div className='absolute top-full left-0 z-50 mt-1 min-w-[150px] rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-500'>
          Searching...
        </div>
      )}
    </div>
  );
}
