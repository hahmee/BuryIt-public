'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function SimpleHero() {
  return (
    <section className='relative flex min-h-[80vh] flex-col items-center justify-center px-4 py-20'>
      {/* Subtle background gradient - gentle pulse */}
      <div
        className='absolute inset-0 animate-pulse'
        style={{
          background: `radial-gradient(ellipse 80% 50% at 50% 40%, rgba(30,40,60,0.4) 0%, transparent 70%)`,
          animationDuration: '4s'
        }}
      />

      {/* Content */}
      <div className='relative z-10 max-w-3xl text-center'>
        {/* Main headline - fade in up */}
        <h1 className='animate-fade-in-up mb-6 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl'>
          <span className='block'>Everyone has something</span>
          <span className='mt-2 block'>
            they want to{' '}
            <span className='from-brand-secondary bg-gradient-to-r to-blue-400 bg-clip-text text-transparent'>
              bury
            </span>
          </span>
        </h1>

        {/* Subheadline - fade in up with delay */}
        <p className='animate-fade-in-up animation-delay-200 mx-auto mb-10 max-w-xl text-lg text-zinc-400 sm:text-xl'>
          Secrets. Failures. Cringy moments. Things you can&apos;t say out loud.
          <br className='hidden sm:block' />
          <span className='text-zinc-500'>
            Bury them here. Rest in peace. Move on.
          </span>
        </p>

        {/* CTA buttons - fade in up with more delay */}
        <div className='animate-fade-in-up animation-delay-400 flex flex-col items-center justify-center gap-4 sm:flex-row'>
          <Button
            asChild
            variant='primary'
            size='pill'
            className='h-12 px-8 text-base transition-transform hover:scale-105 sm:h-14 sm:px-10 sm:text-lg'
          >
            <Link href='/'>
              Browse Graves
              <ArrowRight className='ml-2 h-5 w-5' />
            </Link>
          </Button>
          <Button
            asChild
            variant='outline-dark'
            size='pill'
            className='h-12 px-8 text-base transition-transform hover:scale-105 sm:h-14 sm:px-10 sm:text-lg'
          >
            <Link href='/bury'>Bury Something</Link>
          </Button>
        </div>

        {/* R.I.P. tagline - fade in */}
        <p className='animate-fade-in animation-delay-600 mt-12 text-sm tracking-widest text-zinc-600'>
          R.I.P.
        </p>
      </div>

      {/* Decorative stars - twinkling */}
      <div className='pointer-events-none absolute inset-0 overflow-hidden'>
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className='animate-twinkle absolute h-[2px] w-[2px] rounded-full bg-white/40'
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 23) % 80}%`,
              animationDelay: `${(i * 0.1) % 3}s`,
              animationDuration: `${2 + (i % 3)}s`
            }}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <div className='absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce'>
        <div className='flex flex-col items-center gap-2 text-zinc-600'>
          <span className='text-xs tracking-widest uppercase'>Scroll</span>
          <svg width='20' height='20' viewBox='0 0 24 24' fill='none'>
            <path
              d='M12 5v14M5 12l7 7 7-7'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
            />
          </svg>
        </div>
      </div>

      {/* CSS animations */}
      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes twinkle {
          0%,
          100% {
            opacity: 0.2;
          }
          50% {
            opacity: 0.8;
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
        .animate-twinkle {
          animation: twinkle 2s ease-in-out infinite;
        }
        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }
        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }
        .animation-delay-600 {
          animation-delay: 0.6s;
          opacity: 0;
        }
      `}</style>
    </section>
  );
}
