'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  ResponsiveSheet,
  ResponsiveSheetContent,
  ResponsiveSheetFooter,
  ResponsiveSheetHeader,
  ResponsiveSheetTitle
} from '@/components/ui/responsive-sheet';
import { format } from 'date-fns';
import { Plus, X } from 'lucide-react';

interface DateSheetProps {
  isOpen: boolean;
  onClose: () => void;
  birthDate?: Date;
  deathDate?: Date;
  onBirthDateChange: (date?: Date) => void;
  onDeathDateChange: (date: Date) => void;
}

export function DateSheet({
  isOpen,
  onClose,
  birthDate,
  deathDate,
  onBirthDateChange,
  onDeathDateChange
}: DateSheetProps) {
  const [showBirthDate, setShowBirthDate] = useState(!!birthDate);

  return (
    <ResponsiveSheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ResponsiveSheetContent className='max-h-[85vh]'>
        <ResponsiveSheetHeader>
          <ResponsiveSheetTitle>When did it happen?</ResponsiveSheetTitle>
        </ResponsiveSheetHeader>

        <div className='max-h-[60vh] space-y-4 overflow-y-auto px-4'>
          {/* Death Date (Required) */}
          <div>
            <div className='mb-2 flex items-center justify-between'>
              <span className='text-sm font-medium text-white'>
                Died <span className='text-red-400'>*</span>
              </span>
              {deathDate && (
                <span className='text-sm text-zinc-400'>
                  {format(deathDate, 'MMM d, yyyy')}
                </span>
              )}
            </div>
            <Calendar
              mode='single'
              selected={deathDate}
              onSelect={(date) => date && onDeathDateChange(date)}
              disabled={(date) => (birthDate ? date < birthDate : false)}
              className='rounded-lg border border-zinc-700 bg-zinc-800'
            />
          </div>

          {/* Birth Date (Optional) - Collapsible */}
          {showBirthDate ? (
            <div>
              <div className='mb-2 flex items-center justify-between'>
                <span className='text-sm font-medium text-zinc-400'>
                  Born <span className='text-zinc-600'>(optional)</span>
                </span>
                <button
                  type='button'
                  onClick={() => {
                    onBirthDateChange(undefined);
                    setShowBirthDate(false);
                  }}
                  className='flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300'
                >
                  <X className='h-3 w-3' />
                  Remove
                </button>
              </div>
              {birthDate ? (
                <div className='flex items-center justify-between rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3'>
                  <span className='text-white'>
                    {format(birthDate, 'MMM d, yyyy')}
                  </span>
                  <button
                    type='button'
                    onClick={() => onBirthDateChange(undefined)}
                    className='text-sm text-zinc-500 hover:text-white'
                  >
                    Change
                  </button>
                </div>
              ) : (
                <Calendar
                  mode='single'
                  selected={birthDate}
                  onSelect={(date) => onBirthDateChange(date)}
                  disabled={(date) => (deathDate ? date > deathDate : false)}
                  className='rounded-lg border border-zinc-700 bg-zinc-800'
                />
              )}
            </div>
          ) : (
            <button
              type='button'
              onClick={() => setShowBirthDate(true)}
              className='flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 py-3 text-sm text-zinc-500 hover:border-zinc-500 hover:text-zinc-300'
            >
              <Plus className='h-4 w-4' />
              Add birth date
            </button>
          )}

          {/* Duration display */}
          {birthDate && deathDate && (
            <div className='rounded-lg bg-zinc-800/50 px-4 py-3 text-center'>
              <span className='text-sm text-zinc-400'>
                Lived for{' '}
                <span className='font-medium text-white'>
                  {Math.ceil(
                    (deathDate.getTime() - birthDate.getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}{' '}
                  days
                </span>
              </span>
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
