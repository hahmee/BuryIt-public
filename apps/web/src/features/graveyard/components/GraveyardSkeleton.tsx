import { Loader2, Moon } from 'lucide-react';
import Link from 'next/link';

export function GraveyardLoading() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-[#0a0a0a]'>
      <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
    </div>
  );
}

export function GraveyardEmpty() {
  return (
    <div className='py-20 text-center'>
      <Moon className='mx-auto mb-4 h-16 w-16 text-zinc-700' />
      <p className='mb-2 text-lg text-zinc-400'>Your graveyard is empty</p>
      <p className='mb-6 text-sm text-zinc-600'>
        Nothing to hide? Time to bury something.
      </p>
      <Link
        href='/bury'
        className='inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-zinc-200'
      >
        Bury Something
      </Link>
    </div>
  );
}

export function GraveyardError({ message }: { message: string }) {
  return (
    <div className='py-20 text-center'>
      <p className='text-red-400'>{message}</p>
    </div>
  );
}
