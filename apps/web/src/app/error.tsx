'use client';

import { Button } from '@/components/ui/button';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// [전역 에러 바운더리] 예상치 못한 에러 발생 시 자동으로 이 컴포넌트 렌더링
export default function Error({ error, reset }: ErrorProps) {
  const router = useRouter();

  useEffect(() => {
    // 에러 로깅 (Sentry 등 연동 가능)
    console.error('Uncaught error:', error);
  }, [error]);

  return (
    <div className='flex min-h-screen items-center justify-center px-4'>
      <div className='text-center'>
        <div className='mb-6 flex justify-center'>
          <div className='rounded-full bg-red-500/10 p-4'>
            <AlertTriangle className='h-12 w-12 text-red-500' />
          </div>
        </div>

        <h1 className='mb-2 text-2xl font-bold text-white'>
          Something went wrong
        </h1>
        <p className='mb-6 text-zinc-400'>
          An unexpected error occurred. Please try again.
        </p>

        {process.env.NODE_ENV === 'development' && (
          <div className='mb-6 max-w-md rounded-lg bg-zinc-900 p-4 text-left'>
            <p className='font-mono text-sm text-red-400'>{error.message}</p>
          </div>
        )}

        <div className='flex justify-center gap-3'>
          <Button onClick={reset} variant='primary' size='pill'>
            <RotateCcw className='mr-2 h-4 w-4' />
            Try again
          </Button>
          <Button
            onClick={() => router.push('/')}
            variant='outline-dark'
            size='pill'
          >
            <Home className='mr-2 h-4 w-4' />
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
