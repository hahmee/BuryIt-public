'use client';

import { Button } from '@/components/ui/button';
import { TombIcon } from '@/components/icons/TombIcon';
import { Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface BuryHeaderProps {
  onSubmit: () => void;
  isSubmitting: boolean;
  isValid: boolean;
  mode: 'create' | 'edit';
}

export function BuryHeader({
  onSubmit,
  isSubmitting,
  isValid,
  mode
}: BuryHeaderProps) {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <header className='sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-[#0a0a0a]/95 px-4 py-3 backdrop-blur-sm'>
      <button
        type='button'
        onClick={handleClose}
        className='rounded-full p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white'
      >
        <X className='h-5 w-5' />
      </button>

      <Button
        type='button'
        onClick={onSubmit}
        disabled={!isValid || isSubmitting}
        variant='primary'
        className='px-5 py-2'
      >
        {isSubmitting ? (
          <>
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            {mode === 'edit' ? 'Saving...' : 'Burying...'}
          </>
        ) : mode === 'edit' ? (
          'Save'
        ) : (
          <>
            <TombIcon size='sm' /> R.I.P.
          </>
        )}
      </Button>
    </header>
  );
}
