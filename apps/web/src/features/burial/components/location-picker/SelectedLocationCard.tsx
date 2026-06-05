/**
 * SelectedLocationCard Component
 *
 * 선택된 위치 표시 컴포넌트
 * Single Responsibility: 선택된 위치 UI만 담당
 */

'use client';

import { MapPin, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { LocationValue } from '../../types/locationTypes';

interface SelectedLocationCardProps {
  value: LocationValue;
  onClear: () => void;
}

export function SelectedLocationCard({
  value,
  onClear
}: SelectedLocationCardProps) {
  return (
    <div className='flex items-center justify-between rounded-lg bg-zinc-800/50 px-3 py-2'>
      <div className='flex min-w-0 flex-1 items-center gap-2'>
        <MapPin className='text-brand-secondary h-4 w-4 shrink-0' />
        <div className='min-w-0 flex-1'>
          <span className='block truncate text-sm text-zinc-300'>
            {value.name}
          </span>
          {value.placeName && (
            <span className='text-brand-secondary block truncate text-xs'>
              📍 {value.placeName}
            </span>
          )}
        </div>
      </div>
      <Button
        type='button'
        variant='icon-ghost'
        size='icon'
        onClick={onClear}
        className='h-8 w-8 shrink-0'
      >
        <X className='h-4 w-4' />
      </Button>
    </div>
  );
}
