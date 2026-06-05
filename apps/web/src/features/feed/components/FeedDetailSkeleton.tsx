import { Loader2 } from 'lucide-react';

export function FeedDetailSkeleton() {
  return (
    <div className='min-h-screen overflow-x-hidden'>
      <div className='mx-auto flex max-w-6xl gap-6 px-3 py-4 sm:px-4 sm:py-6'>
        <div className='min-w-0 flex-1'>
          <div className='flex h-[60vh] items-center justify-center'>
            <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
          </div>
        </div>
      </div>
    </div>
  );
}
