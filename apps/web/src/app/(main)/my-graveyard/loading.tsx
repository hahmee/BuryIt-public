import { Skeleton } from '@/components/ui/skeleton';

export default function MyGraveyardLoading() {
  return (
    <div className='mx-auto w-full max-w-3xl space-y-6 px-4 py-8'>
      <Skeleton className='h-8 w-40' />
      <div className='flex gap-2'>
        <Skeleton className='h-9 w-20' />
        <Skeleton className='h-9 w-20' />
        <Skeleton className='h-9 w-20' />
      </div>
      <div className='space-y-3'>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className='h-24 w-full rounded-2xl' />
        ))}
      </div>
    </div>
  );
}
