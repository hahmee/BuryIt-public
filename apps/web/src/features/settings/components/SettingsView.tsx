'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, LogOut, Mail, Shield } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';

export function SettingsView() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      router.push('/');
    } catch {
      toast.error('Failed to log out');
    }
  };

  if (authLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-zinc-500' />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className='min-h-screen bg-[#0a0a0a]'>
      {/* Header */}
      <header className='border-b border-zinc-800/30'>
        <div className='mx-auto max-w-2xl px-4 py-6'>
          <div className='flex items-center gap-4'>
            <Link
              href='/my-graveyard'
              className='flex h-10 w-10 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white'
            >
              <ArrowLeft className='h-5 w-5' />
            </Link>
            <div>
              <h1 className='text-2xl font-bold text-white'>Settings</h1>
              <p className='text-sm text-zinc-500'>Account settings</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className='mx-auto max-w-2xl space-y-6 px-4 py-8'>
        {/* Account Section */}
        <div className='rounded-xl border border-zinc-800 bg-zinc-900/50 p-6'>
          <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-white'>
            <Mail className='h-5 w-5 text-zinc-400' />
            Account
          </h2>

          <div className='space-y-4'>
            <div>
              <label className='mb-2 block text-sm text-zinc-400'>Email</label>
              <div className='w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-zinc-400'>
                {user?.email || 'No email'}
              </div>
            </div>
          </div>
        </div>

        {/* Privacy Section */}
        <div className='rounded-xl border border-zinc-800 bg-zinc-900/50 p-6'>
          <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-white'>
            <Shield className='h-5 w-5 text-zinc-400' />
            Privacy
          </h2>

          <div className='space-y-3 text-sm text-zinc-400'>
            <p>
              <span className='text-white'>BuryIt is fully anonymous.</span>{' '}
              Your identity is never revealed to other users.
            </p>
            <p>
              Each tombstone you create gets a unique anonymous name and icon
              that only applies to that specific post.
            </p>
            <p>
              When you comment on a tombstone, you get a different anonymous
              identity for each tombstone you participate in.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className='rounded-xl border border-zinc-800 bg-zinc-900/50 p-6'>
          <Button
            onClick={handleLogout}
            variant='outline-dark'
            className='w-full justify-center gap-2 rounded-lg border-red-900/50 text-red-400 hover:bg-red-900/20 hover:text-red-300'
          >
            <LogOut className='h-4 w-4' />
            Log Out
          </Button>
        </div>

        {/* About Section */}
        <div className='pt-4 text-center text-xs text-zinc-600'>
          <p className='mb-3'>BuryIt v1.0.0</p>

          <div className='space-y-2'>
            <p className='font-medium text-zinc-500'>Third-party Services</p>
            <p>
              Maps by{' '}
              <a
                href='https://www.mapbox.com'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                Mapbox
              </a>
              {' · '}
              <a
                href='https://www.openstreetmap.org/copyright'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                © OpenStreetMap
              </a>
            </p>
            <p>
              Place data by{' '}
              <a
                href='https://www.google.com/maps'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                Google
              </a>
            </p>
            <p>
              Space textures by{' '}
              <a
                href='https://www.solarsystemscope.com/textures/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                Solar System Scope
              </a>{' '}
              <span className='text-zinc-700'>(CC BY 4.0)</span>
            </p>
            <p>
              Icons by{' '}
              <a
                href='https://www.flaticon.com/authors/freepik'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                Freepik
              </a>{' '}
              from{' '}
              <a
                href='https://www.flaticon.com'
                target='_blank'
                rel='noopener noreferrer'
                className='text-zinc-500 underline hover:text-zinc-400'
              >
                Flaticon
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
