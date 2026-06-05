'use client';

import { CATEGORY_BY_ID, type CategoryId } from '@/constants/categories';
import { CategoryIcon } from '@/components/ui/category-icon';
import { Chip } from '@/components/ui/chip';
import type { LocationValue } from '../LocationPicker';
import { format } from 'date-fns';
import { Calendar, MapPin } from 'lucide-react';

interface SelectedOptionsProps {
  deathDate?: Date;
  birthDate?: Date;
  location?: LocationValue;
  category?: CategoryId | null;
  tags: string[];
  onClearDate?: () => void;
  onClearLocation?: () => void;
  onClearCategory?: () => void;
  onRemoveTag?: (tag: string) => void;
}

export function SelectedOptions({
  deathDate,
  birthDate,
  location,
  category,
  tags,
  onClearDate,
  onClearLocation,
  onClearCategory,
  onRemoveTag
}: SelectedOptionsProps) {
  const hasAnyOption = deathDate || location || category || tags.length > 0;

  if (!hasAnyOption) return null;

  // Format date label
  const dateLabel = deathDate
    ? birthDate
      ? `${format(birthDate, 'MMM d, yyyy')} ~ ${format(deathDate, 'MMM d, yyyy')}`
      : format(deathDate, 'MMM d, yyyy')
    : '';

  return (
    <div className='space-y-2'>
      {/* Date & Location & Category row */}
      <div className='flex flex-wrap items-center gap-2 text-sm'>
        {deathDate && (
          <Chip
            variant='default'
            size='sm'
            icon={<Calendar className='h-3.5 w-3.5' />}
            onRemove={onClearDate}
          >
            {dateLabel}
          </Chip>
        )}

        {location && (
          <Chip
            variant='default'
            size='sm'
            icon={<MapPin className='h-3.5 w-3.5' />}
            onRemove={onClearLocation}
          >
            {location.placeName || location.city || location.name}
          </Chip>
        )}

        {category && CATEGORY_BY_ID[category] && (
          <Chip variant='category' size='sm' onRemove={onClearCategory}>
            <CategoryIcon
              name={CATEGORY_BY_ID[category].icon}
              size={14}
              className='inline'
            />{' '}
            {CATEGORY_BY_ID[category].label}
          </Chip>
        )}
      </div>

      {/* Tags row */}
      {tags.length > 0 && (
        <div className='flex flex-wrap gap-1.5'>
          {tags.map((tag) => (
            <Chip
              key={tag}
              variant='hashtag'
              size='sm'
              onRemove={onRemoveTag ? () => onRemoveTag(tag) : undefined}
            >
              #{tag}
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}
