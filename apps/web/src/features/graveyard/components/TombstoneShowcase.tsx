'use client';

import { useEffect, useState } from 'react';

// Example data for showcase (Unsplash - free for commercial use)
const SHOWCASE_TOMBSTONES = [
  {
    id: '1',
    title: 'My 2024 Diet',
    date: 'Jan 1 - Jan 3',
    imageUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=200&fit=crop&crop=face'
  },
  {
    id: '2',
    title: 'That Drunk Text',
    date: 'Oct 15, 2024',
    imageUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=200&fit=crop&crop=face'
  },
  {
    id: '3',
    title: 'My Side Project',
    date: 'Every Weekend',
    imageUrl:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=200&fit=crop&crop=face'
  }
];

function MiniTombstone({
  title,
  date,
  delay,
  imageUrl
}: {
  title: string;
  date: string;
  delay: number;
  imageUrl?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`relative aspect-[9/16] w-full max-w-[200px] overflow-hidden rounded-2xl shadow-2xl shadow-black/50 transition-all duration-700 hover:scale-105 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
    >
      {/* Background */}
      <div
        className='absolute inset-0'
        style={{
          background: `linear-gradient(180deg,
            #0c0c0c 0%,
            #1a1510 40%,
            #1f1912 70%,
            #12100c 100%
          )`
        }}
      />

      {/* Tombstone Image */}
      <div className='absolute inset-0 flex items-center justify-center'>
        <div className='relative h-full w-full'>
          <img
            src='/assets/share/gravestone.png'
            alt='Gravestone'
            className='h-full w-full scale-105 object-contain drop-shadow-2xl'
          />

          {/* Text Overlay */}
          <div className='absolute inset-0 flex flex-col items-center justify-center pb-4'>
            {/* Portrait Image - oval like RipMemeCard */}
            {imageUrl && (
              <div
                className='relative mb-2 overflow-hidden rounded-full'
                style={{ width: '50px', height: '62px' }}
              >
                {}
                <img
                  src={imageUrl}
                  alt='Portrait'
                  className='h-full w-full object-cover'
                  style={{
                    filter:
                      'grayscale(100%) sepia(20%) contrast(1.1) brightness(0.8)'
                  }}
                />
                {/* Carved effect overlay */}
                <div
                  className='pointer-events-none absolute inset-0 rounded-full'
                  style={{
                    boxShadow: `
                      inset 2px 2px 6px rgba(0,0,0,0.7),
                      inset -1px -1px 4px rgba(255,255,255,0.15)
                    `
                  }}
                />
              </div>
            )}

            {/* R.I.P. */}
            <h3
              className='font-serif text-xl font-black tracking-widest sm:text-2xl'
              style={{
                color: 'transparent',
                background: 'linear-gradient(180deg, #4a4035 0%, #2d2520 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                textShadow: `
                  2px 2px 1px rgba(255,255,255,0.15),
                  -1px -1px 1px rgba(0,0,0,0.8)
                `,
                letterSpacing: '0.15em'
              }}
            >
              R.I.P
            </h3>

            {/* Divider */}
            <div
              className='my-1 h-px w-10 sm:w-14'
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(60,50,40,0.5), transparent)'
              }}
            />

            {/* Title */}
            <p
              className='max-w-[120px] text-center font-serif text-[10px] leading-snug font-medium sm:max-w-[140px] sm:text-xs'
              style={{
                color: '#3d3428',
                textShadow: `
                  1px 1px 1px rgba(255,255,255,0.25),
                  -1px -1px 1px rgba(0,0,0,0.3)
                `
              }}
            >
              "{title}"
            </p>

            {/* Date */}
            <p
              className='mt-1.5 font-serif text-[8px] sm:text-[10px]'
              style={{
                color: '#4a4035',
                textShadow:
                  '1px 1px 1px rgba(255,255,255,0.2), -1px -1px 1px rgba(0,0,0,0.25)'
              }}
            >
              {date}
            </p>
          </div>
        </div>
      </div>

      {/* Vignette */}
      <div
        className='pointer-events-none absolute inset-0'
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)'
        }}
      />

      {/* Bottom branding */}
      <div className='absolute right-0 bottom-3 left-0 text-center'>
        <p className='font-serif text-[8px] tracking-widest text-zinc-600 sm:text-[10px]'>
          BuryIt
        </p>
      </div>
    </div>
  );
}

export function TombstoneShowcase() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className='relative overflow-hidden border-t border-zinc-800/50 py-16 sm:py-24'>
      {/* Subtle background glow */}
      <div
        className='absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-3xl'
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)'
        }}
      />

      <div className='mx-auto max-w-5xl px-4'>
        {/* Section Header */}
        <div className='mb-12 text-center'>
          <p
            className={`mb-2 text-sm font-medium text-zinc-500 transition-all duration-700 ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            Your story, immortalized
          </p>
          <h2
            className={`text-2xl font-bold text-white transition-all delay-100 duration-700 sm:text-3xl md:text-4xl ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            Beautiful tombstones for your burdens
          </h2>
          <p
            className={`mx-auto mt-3 max-w-md text-zinc-500 transition-all delay-200 duration-700 ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-5 opacity-0'
            }`}
          >
            Create shareable memorial cards. Download or share to your story.
          </p>
        </div>

        {/* Tombstone Cards */}
        <div className='flex items-center justify-center gap-4 sm:gap-6 md:gap-8'>
          {SHOWCASE_TOMBSTONES.map((tombstone, index) => (
            <MiniTombstone
              key={tombstone.id}
              title={tombstone.title}
              date={tombstone.date}
              imageUrl={tombstone.imageUrl}
              delay={300 + index * 150}
            />
          ))}
        </div>

        {/* CTA */}
        <div
          className={`mt-10 text-center transition-all delay-700 duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          <a
            href='/bury'
            className='inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20'
          >
            Create yours
            <svg
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            >
              <path d='M5 12h14M12 5l7 7-7 7' />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
