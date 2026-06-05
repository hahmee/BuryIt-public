import { Skeleton } from '@/components/ui/skeleton';

export default function GraveLoading() {
  return (
    <div className='mx-auto w-full max-w-3xl space-y-6 px-4 py-8'>
      <div className='flex items-center gap-3'>
        <Skeleton className='h-10 w-10 rounded-full' />
        <div className='space-y-2'>
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-3 w-32' />
        </div>
      </div>
      <Skeleton className='h-64 w-full rounded-2xl' />
      <div className='space-y-2'>
        <Skeleton className='h-5 w-3/4' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-2/3' />
      </div>
      <div className='space-y-3 pt-4'>
        <Skeleton className='h-16 w-full rounded-2xl' />
        <Skeleton className='h-16 w-full rounded-2xl' />
        <Skeleton className='h-16 w-full rounded-2xl' />
      </div>
    </div>
  );
}
