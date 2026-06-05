import { Skeleton } from '@/components/ui/skeleton';

export default function BuryLoading() {
  return (
    <div className='mx-auto w-full max-w-2xl space-y-6 px-4 py-8'>
      <Skeleton className='h-8 w-56' />
      <Skeleton className='h-4 w-72' />
      <div className='space-y-3'>
        <Skeleton className='h-11 w-full' />
        <Skeleton className='h-32 w-full' />
        <Skeleton className='h-11 w-full' />
      </div>
      <div className='flex gap-2'>
        <Skeleton className='h-9 w-20' />
        <Skeleton className='h-9 w-20' />
        <Skeleton className='h-9 w-20' />
      </div>
      <Skeleton className='h-12 w-full' />
    </div>
  );
}
