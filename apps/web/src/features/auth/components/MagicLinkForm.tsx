'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Loader2, CheckCircle, ArrowLeft } from 'lucide-react';

interface MagicLinkFormProps {
  onBack?: () => void;
}

export default function MagicLinkForm({ onBack }: MagicLinkFormProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/magic/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to send magic link');
        return;
      }

      setIsSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Success state - email sent
  if (isSent) {
    return (
      <div className='space-y-6 text-center'>
        <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10'>
          <CheckCircle className='h-8 w-8 text-green-500' />
        </div>

        <div>
          <h3 className='text-lg font-semibold text-white'>Check your email</h3>
          <p className='mt-2 text-sm text-zinc-400'>
            We sent a sign-in link to
          </p>
          <p className='mt-1 font-medium text-white'>{email}</p>
        </div>

        <p className='text-xs text-zinc-500'>
          Click the link in the email to sign in. The link expires in 15
          minutes.
        </p>

        <div className='rounded-lg bg-zinc-800/50 px-4 py-3'>
          <p className='text-sm text-zinc-300'>
            Can't find it? Check your{' '}
            <span className='font-medium text-white'>spam folder</span> —
            <br />
            <span className='text-zinc-400'>
              sometimes we end up in the graveyard too. 🪦
            </span>
          </p>
        </div>

        <div className='space-y-3 pt-4'>
          <button
            onClick={() => {
              setIsSent(false);
              setEmail('');
            }}
            className='text-sm text-zinc-400 hover:text-white'
          >
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  // Email input form
  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      {onBack && (
        <button
          type='button'
          onClick={onBack}
          className='flex items-center gap-1 text-sm text-zinc-400 hover:text-white'
        >
          <ArrowLeft className='h-4 w-4' />
          Back
        </button>
      )}

      <div className='space-y-2'>
        <label htmlFor='email' className='text-sm font-medium text-zinc-300'>
          Email address
        </label>
        <Input
          id='email'
          type='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='you@example.com'
          required
          className='w-full rounded-lg border-zinc-700 bg-zinc-800/50 px-4 py-3 text-white placeholder-zinc-500'
        />
      </div>

      {error && <p className='text-sm text-red-400'>{error}</p>}

      <Button
        type='submit'
        variant='primary'
        className='w-full'
        disabled={isLoading || !email}
      >
        {isLoading ? (
          <>
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            Sending...
          </>
        ) : (
          <>
            <Mail className='mr-2 h-4 w-4' />
            Send magic link
          </>
        )}
      </Button>
    </form>
  );
}
