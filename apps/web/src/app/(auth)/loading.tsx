import { Skeleton } from '@/components/ui/skeleton';

export default function AuthLoading() {
  return (
    <div className='mx-auto flex min-h-[60vh] w-full max-w-sm flex-col justify-center gap-6 px-4 py-12'>
      <div className='space-y-2'>
        <Skeleton className='h-7 w-40' />
        <Skeleton className='h-4 w-56' />
      </div>
      <div className='space-y-3'>
        <Skeleton className='h-11 w-full' />
        <Skeleton className='h-11 w-full' />
      </div>
      <Skeleton className='h-11 w-full' />
      <Skeleton className='mx-auto h-4 w-32' />
    </div>
  );
}
