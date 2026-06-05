import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsLoading() {
  return (
    <div className='mx-auto w-full max-w-2xl space-y-8 px-4 py-8'>
      <Skeleton className='h-8 w-32' />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className='space-y-3'>
          <Skeleton className='h-5 w-28' />
          <Skeleton className='h-11 w-full' />
          <Skeleton className='h-3 w-56' />
        </div>
      ))}
      <Skeleton className='h-11 w-32' />
    </div>
  );
}
