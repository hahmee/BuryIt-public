'use client';

import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  loading?: boolean;
}

export default function SocialButton({
  icon,
  children,
  loading,
  ...rest
}: Props) {
  return (
    <button
      type='button'
      {...rest}
      disabled={loading || rest.disabled}
      className={[
        'flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3',
        'font-medium text-zinc-200 transition-colors',
        'hover:border-zinc-600 hover:bg-zinc-700 hover:text-white',
        'focus:ring-2 focus:ring-zinc-600 focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        rest.className ?? ''
      ].join(' ')}
      aria-busy={loading ? 'true' : 'false'}
    >
      {loading ? <Loader2 className='h-5 w-5 animate-spin' /> : icon}
      <span>{children}</span>
    </button>
  );
}
