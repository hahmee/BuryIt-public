import { Loader2 } from 'lucide-react';

export function FeedSkeleton() {
  return (
    <div className='flex h-[50vh] items-center justify-center'>
      <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
    </div>
  );
}

export function FeedError({ message }: { message?: string }) {
  return (
    <div className='flex h-[50vh] items-center justify-center'>
      <div className='text-center'>
        <p className='text-lg text-red-400'>Something went wrong...</p>
        {message && <p className='mt-2 text-sm text-zinc-600'>{message}</p>}
      </div>
    </div>
  );
}

export function FeedEmpty({ searchQuery }: { searchQuery?: string | null }) {
  return (
    <div className='flex h-[50vh] items-center justify-center'>
      <div className='text-center'>
        {searchQuery ? (
          <>
            <p className='text-lg text-zinc-400'>No graves found</p>
            <p className='mt-2 text-sm text-zinc-600'>
              No results for "{searchQuery}". Try a different search.
            </p>
          </>
        ) : (
          <>
            <p className='text-lg text-zinc-400'>The graveyard is quiet...</p>
            <p className='mt-2 text-sm text-zinc-600'>
              Be the first to bury something.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
