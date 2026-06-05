'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

const STORAGE_KEY = 'buryit-welcome-dismissed';

export function WelcomeBanner() {
  const [isDismissed, setIsDismissed] = useState(true); // 기본값 true로 깜빡임 방지

  useEffect(() => {
    const dismissed = localStorage.getItem(STORAGE_KEY);
    setIsDismissed(dismissed === 'true');
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem(STORAGE_KEY, 'true');
  };

  if (isDismissed) return null;

  return (
    <div className='relative border-b border-zinc-800 bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-zinc-900 px-4 py-3'>
      <div className='mx-auto flex max-w-6xl items-center justify-between gap-4'>
        <p className='text-sm text-zinc-300'>Everyone has something to bury.</p>
        <div className='flex items-center gap-3'>
          <Link
            href='/bury'
            className='bg-brand-primary hover:bg-brand-primary/90 shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-white transition-colors'
          >
            Bury Yours
          </Link>
          <button
            onClick={handleDismiss}
            className='shrink-0 rounded-full p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300'
            aria-label='Dismiss'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
      </div>
    </div>
  );
}
