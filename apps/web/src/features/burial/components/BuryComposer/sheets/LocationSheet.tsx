'use client';

import { Button } from '@/components/ui/button';
import {
  ResponsiveSheet,
  ResponsiveSheetContent,
  ResponsiveSheetFooter,
  ResponsiveSheetHeader,
  ResponsiveSheetTitle
} from '@/components/ui/responsive-sheet';
import { LocationPicker, type LocationValue } from '../../LocationPicker';

interface LocationSheetProps {
  isOpen: boolean;
  onClose: () => void;
  value?: LocationValue;
  onChange: (location: LocationValue | undefined) => void;
}

export function LocationSheet({
  isOpen,
  onClose,
  value,
  onChange
}: LocationSheetProps) {
  return (
    <ResponsiveSheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ResponsiveSheetContent className='max-h-[85vh]'>
        <ResponsiveSheetHeader className='pb-2'>
          <ResponsiveSheetTitle>Where to bury?</ResponsiveSheetTitle>
        </ResponsiveSheetHeader>

        <div className='flex-1 overflow-y-auto px-4'>
          <LocationPicker value={value} onChange={onChange} />
        </div>

        <ResponsiveSheetFooter className='border-t border-zinc-800'>
          <div className='flex w-full gap-2'>
            {value && (
              <Button
                variant='outline-dark'
                onClick={() => {
                  onChange(undefined);
                  onClose();
                }}
                className='flex-1'
              >
                Clear
              </Button>
            )}
            <Button onClick={onClose} variant='primary' className='flex-1'>
              Done
            </Button>
          </div>
        </ResponsiveSheetFooter>
      </ResponsiveSheetContent>
    </ResponsiveSheet>
  );
}
