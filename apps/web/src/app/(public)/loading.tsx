import { Skeleton } from '@/components/ui/skeleton';

export default function PublicLoading() {
  return (
    <div className='mx-auto w-full max-w-3xl space-y-6 px-4 py-8'>
      <Skeleton className='h-8 w-64' />
      <Skeleton className='h-4 w-48' />
      <div className='space-y-3 pt-4'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-11/12' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-4/5' />
      </div>
    </div>
  );
}
