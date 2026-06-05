'use client';

import { Button } from '@/components/ui/button';
import { Chip, ToggleChip } from '@/components/ui/chip';
import {
  ResponsiveSheet,
  ResponsiveSheetContent,
  ResponsiveSheetFooter,
  ResponsiveSheetHeader,
  ResponsiveSheetTitle
} from '@/components/ui/responsive-sheet';
import { useState } from 'react';
import { HashtagAutocomplete } from '../../HashtagAutocomplete';

interface TagSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  suggestedTags: string[];
  maxTags?: number;
}

export function TagSheet({
  isOpen,
  onClose,
  tags,
  onAddTag,
  onRemoveTag,
  suggestedTags,
  maxTags = 5
}: TagSheetProps) {
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = (tag?: string) => {
    const tagToAdd = (tag || tagInput).trim().replace(/^#/, '');
    if (tagToAdd && tags.length < maxTags && !tags.includes(tagToAdd)) {
      onAddTag(tagToAdd);
      setTagInput('');
    }
  };

  const availableSuggestions = suggestedTags.filter(
    (tag) => !tags.includes(tag)
  );

  return (
    <ResponsiveSheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ResponsiveSheetContent>
        <ResponsiveSheetHeader>
          <ResponsiveSheetTitle>
            Add tags{' '}
            <span className='text-sm font-normal text-zinc-500'>
              ({tags.length}/{maxTags})
            </span>
          </ResponsiveSheetTitle>
        </ResponsiveSheetHeader>

        <div className='space-y-4 px-4'>
          {/* Current tags */}
          {tags.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  variant='hashtag'
                  onRemove={() => onRemoveTag(tag)}
                >
                  #{tag}
                </Chip>
              ))}
            </div>
          )}

          {/* Tag input */}
          {tags.length < maxTags && (
            <HashtagAutocomplete
              value={tagInput}
              onChange={setTagInput}
              onSelect={handleAddTag}
            />
          )}

          {/* Suggested tags */}
          {availableSuggestions.length > 0 && tags.length < maxTags && (
            <div>
              <p className='mb-2 text-xs text-zinc-500'>Suggested tags</p>
              <div className='flex flex-wrap gap-2'>
                {availableSuggestions.map((tag) => (
                  <ToggleChip
                    key={tag}
                    variant='default'
                    onClick={() => handleAddTag(tag)}
                  >
                    +{tag}
                  </ToggleChip>
                ))}
              </div>
            </div>
          )}
        </div>

        <ResponsiveSheetFooter>
          <Button onClick={onClose} variant='primary' className='w-full'>
            Done
          </Button>
        </ResponsiveSheetFooter>
      </ResponsiveSheetContent>
    </ResponsiveSheet>
  );
}
