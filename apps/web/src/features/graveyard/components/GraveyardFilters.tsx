'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Funnel, CaretDown, Sparkle } from '@phosphor-icons/react';
import type { FilterType } from '../types';

interface GraveyardFiltersProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Buried' },
  { value: 'ascended', label: 'Ascended' }
];

export function GraveyardFilters({
  filter,
  onFilterChange
}: GraveyardFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentLabel =
    FILTER_OPTIONS.find((o) => o.value === filter)?.label ?? 'All';

  return (
    <div className='sticky top-0 z-30 border-b border-zinc-800/30 bg-[#0a0a0a]/80 backdrop-blur-md'>
      <div className='mx-auto max-w-6xl px-4 py-2'>
        <div className='relative inline-block'>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className='flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 transition-all hover:bg-zinc-800/50 hover:text-white active:scale-[0.97]'
          >
            <Funnel className='h-4 w-4' weight='bold' />
            {currentLabel}
            <CaretDown
              className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              weight='bold'
            />
          </button>
          <AnimatePresence>
            {isOpen && (
              <motion.div
                className='absolute top-full left-0 z-50 mt-1 w-36 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/95 shadow-xl backdrop-blur'
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                {FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      onFilterChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-all hover:bg-zinc-800 active:bg-zinc-700 ${
                      filter === option.value ? 'text-white' : 'text-zinc-500'
                    }`}
                  >
                    {option.value === 'ascended' && (
                      <Sparkle
                        className='h-3.5 w-3.5 text-amber-400'
                        weight='fill'
                      />
                    )}
                    {option.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
