'use client';

import { useState } from 'react';
import GoogleLoginButton from '@/features/auth/components/GoogleLoginButton';
import MagicLinkForm from '@/features/auth/components/MagicLinkForm';
import { useSearchParams } from 'next/navigation';
import { Mail } from 'lucide-react';
import Image from 'next/image';
import { Logo } from '@/components/common/Logo';

export default function AuthForm() {
  const sp = useSearchParams();
  const returnTo = sp.get('returnTo') || sp.get('redirect') || '/';
  const [showMagicLink, setShowMagicLink] = useState(false);

  return (
    <div className='flex h-screen overflow-hidden'>
      {/* Left Panel - Branding */}
      <div className='relative hidden flex-col justify-between overflow-hidden bg-[#0a0a0a] p-12 lg:flex lg:w-1/2'>
        {/* Right Edge Gradient */}
        <div className='absolute top-0 right-0 bottom-0 z-20 w-32 bg-gradient-to-r from-transparent to-[#0a0a0a]' />
        {/* Background Pattern */}
        <div className='absolute inset-0 opacity-5'>
          <div
            className='absolute inset-0'
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}
          />
        </div>

        {/* Gradient Overlay */}
        <div className='absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-cyan-900/20' />

        {/* Content */}
        <div className='relative z-10'>
          <Logo size={48} textSize='2xl' className='gap-3' />
        </div>

        <div className='relative z-10 space-y-6'>
          <h1 className='text-4xl leading-tight font-bold text-white'>
            Everyone has
            <br />
            <span className='text-zinc-400'>something to bury.</span>
          </h1>
          <p className='max-w-md text-lg text-zinc-500'>
            Secrets. Failures. Regrets. Things you can&apos;t say out loud.
            <br />
            Bury them here. Anonymously.{' '}
            <span className='text-zinc-400'>R.I.P.</span>
          </p>
        </div>

        {/* Spacer */}
        <div />
      </div>

      {/* Right Panel - Login */}
      <div className='flex w-full flex-col overflow-y-auto bg-[#0a0a0a] lg:w-1/2'>
        {/* Left Edge Gradient */}
        <div className='absolute top-0 bottom-0 left-0 z-10 hidden w-16 bg-gradient-to-r from-[#0a0a0a] to-transparent lg:block' />

        {/* Mobile Header */}
        <div className='flex items-center justify-center p-4 lg:hidden'>
          <Logo size={28} textSize='md' />
        </div>

        {/* Login Content */}
        <div className='flex flex-1 items-center justify-center px-6 py-6 lg:px-12'>
          <div className='w-full max-w-sm'>
            {/* Title */}
            <div className='mb-8 text-center'>
              <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm'>
                <Image
                  src='/assets/logos/logo.png'
                  alt='BuryIt'
                  width={48}
                  height={48}
                  className='h-12 w-12'
                />
              </div>
              <h2 className='text-2xl font-bold text-white'>
                Welcome to BuryIt
              </h2>
              <p className='mt-2 text-sm text-zinc-500'>
                Sign in to bury your secrets
              </p>
            </div>

            {showMagicLink ? (
              <MagicLinkForm onBack={() => setShowMagicLink(false)} />
            ) : (
              <>
                {/* Social Login Buttons */}
                <div className='space-y-3'>
                  <GoogleLoginButton returnTo={returnTo} />
                </div>

                {/* Divider */}
                <div className='relative my-6'>
                  <div className='absolute inset-0 flex items-center'>
                    <div className='w-full border-t border-zinc-800' />
                  </div>
                  <div className='relative flex justify-center text-xs'>
                    <span className='bg-[#0a0a0a] px-2 text-zinc-500'>or</span>
                  </div>
                </div>

                {/* Magic Link Button */}
                <button
                  onClick={() => setShowMagicLink(true)}
                  className='flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800'
                >
                  <Mail className='h-4 w-4' />
                  Continue with Email
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
