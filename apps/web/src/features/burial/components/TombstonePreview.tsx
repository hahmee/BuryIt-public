'use client';

import { useMemo } from 'react';
import { getBurialStyle, type BurialStyleId } from '../types/burial-styles';

interface TombstonePreviewProps {
  burialStyle?: BurialStyleId;
  title?: string;
  birthDate?: Date;
  deathDate?: Date;
  story?: string;
  anonymousName?: string;
  imageFile?: File;
  hashtags?: string[];
  location?: string;
}

export function TombstonePreview({
  burialStyle = 'tombstone',
  title = '',
  birthDate,
  deathDate,
  story = '',
  anonymousName = '',
  imageFile,
  hashtags = [],
  location
}: TombstonePreviewProps) {
  const _style = getBurialStyle(burialStyle);

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

  const dateDisplay =
    birthDate && deathDate
      ? `${formatDate(birthDate)} — ${formatDate(deathDate)}`
      : deathDate
        ? formatDate(deathDate)
        : '???';

  const imageUrl = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return null;
  }, [imageFile]);

  // Common info section
  const InfoSection = () => (
    <div className='mt-4 text-center'>
      <p className='mb-2 line-clamp-2 text-center text-xs leading-relaxed text-gray-300'>
        "{story || 'Your story will appear here...'}"
      </p>
      <p className='text-[10px] text-gray-500'>
        — {anonymousName || 'Anonymous'}
      </p>
      {location && (
        <p className='mt-1 text-[10px] text-zinc-400/70'>
          📍 {location.length > 25 ? location.slice(0, 25) + '...' : location}
        </p>
      )}
      {hashtags.length > 0 && (
        <div className='mt-3 flex flex-wrap justify-center gap-1'>
          {hashtags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className='rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60'
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  // Different style renderers
  const renderStyle = () => {
    switch (burialStyle) {
      case 'tombstone':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6 pb-4'>
              {/* Stars */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-30'>
                {[...Array(15)].map((_, i) => (
                  <div
                    key={i}
                    className='bg-brand-secondary absolute h-1 w-1 animate-pulse rounded-full'
                    style={{
                      left: `${(i * 19 + 5) % 95}%`,
                      top: `${(i * 13 + 3) % 45}%`,
                      opacity: 0.2 + (i % 4) * 0.2,
                      animationDelay: `${i * 0.3}s`
                    }}
                  />
                ))}
              </div>

              {/* Tombstone shape */}
              <div className='relative mx-auto flex h-48 w-36 flex-col items-center rounded-t-full bg-gradient-to-b from-zinc-500 to-zinc-700 p-4 pt-6 shadow-xl'>
                <div className='mb-2 text-zinc-400'>✝</div>
                <p className='text-[8px] tracking-wider text-zinc-400'>
                  R.I.P.
                </p>
                <h3 className='mt-2 line-clamp-2 text-center text-sm font-bold text-white'>
                  {title || '...'}
                </h3>
                <p className='mt-1 text-[9px] text-zinc-400'>{dateDisplay}</p>
                {imageUrl && (
                  <div className='mt-2 h-12 w-16 overflow-hidden rounded-sm'>
                    <img
                      src={imageUrl}
                      alt=''
                      className='h-full w-full object-cover opacity-70'
                    />
                  </div>
                )}
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'mummy':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-amber-950 via-yellow-900 to-amber-950 p-6 pb-4'>
              {/* Sand particles */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-40'>
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute h-0.5 w-0.5 rounded-full bg-amber-400'
                    style={{
                      left: `${(i * 17 + 3) % 95}%`,
                      top: `${(i * 11 + 5) % 85}%`,
                      opacity: 0.3 + (i % 3) * 0.2
                    }}
                  />
                ))}
              </div>

              {/* Sarcophagus */}
              <div
                className='relative mx-auto flex h-52 w-32 flex-col items-center bg-gradient-to-b from-amber-600 to-amber-800 p-4 shadow-xl'
                style={{
                  clipPath:
                    'polygon(15% 0%, 85% 0%, 100% 10%, 100% 100%, 0% 100%, 0% 10%)'
                }}
              >
                {/* Face area */}
                <div className='mb-2 flex h-16 w-20 items-center justify-center rounded-lg bg-amber-900/50'>
                  <span className='text-3xl'>🧟</span>
                </div>
                <div className='mt-2 text-center'>
                  <h3 className='line-clamp-2 text-sm font-bold text-amber-100'>
                    {title || '...'}
                  </h3>
                  <p className='mt-1 text-[9px] text-amber-300/70'>
                    {dateDisplay}
                  </p>
                </div>
                {/* Bandage lines */}
                <div className='absolute inset-x-2 top-24 space-y-2 opacity-30'>
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className='h-0.5 bg-amber-200' />
                  ))}
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'viking':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-slate-900 via-orange-950 to-slate-900 p-6 pb-4'>
              {/* Fire particles */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl'>
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute animate-pulse rounded-full bg-orange-500'
                    style={{
                      left: `${30 + ((i * 7) % 40)}%`,
                      bottom: `${20 + ((i * 5) % 30)}%`,
                      width: `${4 + (i % 3) * 2}px`,
                      height: `${6 + (i % 4) * 3}px`,
                      opacity: 0.4 + (i % 3) * 0.2,
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>

              {/* Viking ship */}
              <div className='relative mx-auto'>
                {/* Ship body */}
                <div className='relative mx-auto h-32 w-48'>
                  <svg viewBox='0 0 200 120' className='h-full w-full'>
                    {/* Ship hull */}
                    <path
                      d='M20 80 Q100 100 180 80 L160 60 Q100 70 40 60 Z'
                      fill='#8B4513'
                    />
                    {/* Ship decorations */}
                    <path
                      d='M10 75 Q100 95 190 75'
                      fill='none'
                      stroke='#D2691E'
                      strokeWidth='3'
                    />
                    {/* Dragon head */}
                    <path
                      d='M180 80 Q200 60 195 40 Q185 50 175 55'
                      fill='#8B4513'
                    />
                  </svg>
                  {/* Fire on ship */}
                  <div className='absolute top-2 left-1/2 -translate-x-1/2 text-4xl'>
                    🔥
                  </div>
                </div>
                <div className='mt-2 text-center'>
                  <h3 className='line-clamp-2 text-lg font-bold text-orange-100'>
                    {title || '...'}
                  </h3>
                  <p className='mt-1 text-xs text-orange-300/70'>
                    {dateDisplay}
                  </p>
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'dia-de-muertos':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-purple-950 via-fuchsia-900 to-purple-950 p-6 pb-4'>
              {/* Flower petals */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl'>
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute text-lg'
                    style={{
                      left: `${(i * 13 + 5) % 90}%`,
                      top: `${(i * 17 + 3) % 80}%`,
                      opacity: 0.3 + (i % 3) * 0.2,
                      transform: `rotate(${i * 30}deg)`
                    }}
                  >
                    {i % 3 === 0 ? '🌸' : i % 3 === 1 ? '🌺' : '✨'}
                  </div>
                ))}
              </div>

              {/* Sugar skull */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div className='relative'>
                  <span className='text-7xl'>💀</span>
                  {/* Decorative elements around skull */}
                  <div className='absolute -top-2 -left-4 text-2xl'>🌸</div>
                  <div className='absolute -top-2 -right-4 text-2xl'>🌺</div>
                </div>
                <div className='mt-4 rounded-lg border-2 border-fuchsia-400/50 bg-black/30 px-4 py-3 text-center'>
                  <h3 className='line-clamp-2 text-lg font-bold text-fuchsia-100'>
                    {title || '...'}
                  </h3>
                  <p className='mt-1 text-xs text-fuchsia-300/70'>
                    {dateDisplay}
                  </p>
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'sky-lantern':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 p-6 pb-4'>
              {/* Stars */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl'>
                {[...Array(25)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute h-1 w-1 animate-pulse rounded-full bg-white'
                    style={{
                      left: `${(i * 11 + 3) % 95}%`,
                      top: `${(i * 7 + 5) % 60}%`,
                      opacity: 0.2 + (i % 4) * 0.15,
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>

              {/* Lantern */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div className='relative'>
                  {/* Lantern glow */}
                  <div className='absolute inset-0 rounded-full bg-orange-400/30 blur-xl' />
                  <div className='relative h-40 w-28 rounded-t-full bg-gradient-to-b from-orange-300 via-orange-400 to-orange-600 p-4 shadow-lg shadow-orange-500/30'>
                    {/* Lantern pattern */}
                    <div className='flex h-full flex-col items-center justify-center text-center'>
                      <span className='text-2xl'>🏮</span>
                      <h3 className='mt-2 line-clamp-2 text-xs font-bold text-orange-900'>
                        {title || '...'}
                      </h3>
                      <p className='mt-1 text-[8px] text-orange-800'>
                        {dateDisplay}
                      </p>
                    </div>
                  </div>
                  {/* Flame at bottom */}
                  <div className='mx-auto -mt-1 h-4 w-8 rounded-b-lg bg-gradient-to-b from-orange-500 to-yellow-300' />
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'burial-mound':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-emerald-950 via-green-900 to-emerald-950 p-6 pb-4'>
              {/* Grass/nature elements */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-40'>
                {[...Array(15)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute text-sm'
                    style={{
                      left: `${(i * 17 + 5) % 90}%`,
                      bottom: `${5 + (i % 3) * 5}%`,
                      opacity: 0.4 + (i % 3) * 0.2
                    }}
                  >
                    🌿
                  </div>
                ))}
              </div>

              {/* Burial mound (봉분) */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div className='relative'>
                  {/* Mound shape */}
                  <div
                    className='h-36 w-44 bg-gradient-to-b from-green-600 via-green-700 to-green-800'
                    style={{
                      borderRadius: '50% 50% 5% 5% / 60% 60% 5% 5%',
                      boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.3)'
                    }}
                  >
                    {/* Stone marker */}
                    <div className='absolute top-4 left-1/2 -translate-x-1/2'>
                      <div className='flex h-20 w-14 flex-col items-center justify-center rounded-t-lg bg-gradient-to-b from-zinc-400 to-zinc-600 p-2 text-center'>
                        <p className='text-[7px] text-zinc-300'>故</p>
                        <h3 className='line-clamp-2 text-[10px] font-bold text-white'>
                          {title || '...'}
                        </h3>
                      </div>
                    </div>
                  </div>
                  <p className='mt-2 text-center text-xs text-green-300/70'>
                    {dateDisplay}
                  </p>
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'coffin':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 p-6 pb-4'>
              {/* Dust particles */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-30'>
                {[...Array(10)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute h-1 w-1 rounded-full bg-zinc-400'
                    style={{
                      left: `${(i * 19 + 7) % 90}%`,
                      top: `${(i * 13 + 5) % 80}%`,
                      opacity: 0.2 + (i % 3) * 0.1
                    }}
                  />
                ))}
              </div>

              {/* Coffin */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div
                  className='relative flex h-48 w-32 flex-col items-center bg-gradient-to-b from-amber-900 to-amber-950 p-4 shadow-xl'
                  style={{
                    clipPath:
                      'polygon(30% 0%, 70% 0%, 85% 15%, 85% 100%, 15% 100%, 15% 15%)'
                  }}
                >
                  {/* Cross on coffin */}
                  <div className='mb-3 text-amber-600'>
                    <svg
                      className='h-8 w-8'
                      viewBox='0 0 24 24'
                      fill='currentColor'
                    >
                      <rect x='10' y='2' width='4' height='20' rx='0.5' />
                      <rect x='4' y='6' width='16' height='4' rx='0.5' />
                    </svg>
                  </div>
                  <h3 className='line-clamp-2 text-center text-sm font-bold text-amber-100'>
                    {title || '...'}
                  </h3>
                  <p className='mt-2 text-[9px] text-amber-300/70'>
                    {dateDisplay}
                  </p>
                  {/* Coffin handles */}
                  <div className='absolute top-1/3 -left-1 h-4 w-2 rounded-full bg-amber-700' />
                  <div className='absolute top-1/3 -right-1 h-4 w-2 rounded-full bg-amber-700' />
                  <div className='absolute top-2/3 -left-1 h-4 w-2 rounded-full bg-amber-700' />
                  <div className='absolute top-2/3 -right-1 h-4 w-2 rounded-full bg-amber-700' />
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'urn':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-zinc-900 via-zinc-800 to-zinc-900 p-6 pb-4'>
              {/* Minimal particles */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-20'>
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute h-px w-px rounded-full bg-white'
                    style={{
                      left: `${(i * 23 + 10) % 90}%`,
                      top: `${(i * 17 + 10) % 80}%`
                    }}
                  />
                ))}
              </div>

              {/* Urn */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div className='relative'>
                  {/* Urn shape */}
                  <div className='flex flex-col items-center'>
                    {/* Lid */}
                    <div className='h-4 w-16 rounded-t-full bg-gradient-to-b from-zinc-400 to-zinc-500' />
                    {/* Neck */}
                    <div className='h-3 w-12 bg-zinc-500' />
                    {/* Body */}
                    <div
                      className='flex h-32 w-28 flex-col items-center justify-center bg-gradient-to-b from-zinc-400 via-zinc-500 to-zinc-600 p-3 text-center'
                      style={{
                        borderRadius: '10% 10% 40% 40% / 5% 5% 30% 30%'
                      }}
                    >
                      <span className='mb-1 text-xl'>⚱️</span>
                      <h3 className='line-clamp-2 text-xs font-semibold text-zinc-100'>
                        {title || '...'}
                      </h3>
                      <p className='mt-1 text-[8px] text-zinc-300'>
                        {dateDisplay}
                      </p>
                    </div>
                    {/* Base */}
                    <div className='h-3 w-20 rounded-b-lg bg-zinc-600' />
                  </div>
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      case 'ghost':
        return (
          <div className='relative mx-auto w-full max-w-[320px]'>
            <div className='rounded-2xl bg-gradient-to-b from-indigo-950 via-purple-900 to-indigo-950 p-6 pb-4'>
              {/* Sparkles */}
              <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl'>
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className='absolute animate-pulse text-xs'
                    style={{
                      left: `${(i * 13 + 5) % 90}%`,
                      top: `${(i * 17 + 3) % 80}%`,
                      opacity: 0.3 + (i % 3) * 0.2,
                      animationDelay: `${i * 0.15}s`
                    }}
                  >
                    ✨
                  </div>
                ))}
              </div>

              {/* Ghost */}
              <div className='relative mx-auto flex flex-col items-center'>
                <div className='relative'>
                  {/* Ghost glow */}
                  <div className='absolute inset-0 rounded-full bg-white/20 blur-2xl' />
                  {/* Ghost body */}
                  <div
                    className='relative text-8xl'
                    style={{
                      filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.5))'
                    }}
                  >
                    👻
                  </div>
                </div>
                <div className='mt-4 rounded-lg bg-white/10 px-4 py-3 text-center backdrop-blur'>
                  <h3 className='line-clamp-2 text-lg font-bold text-white'>
                    {title || '...'}
                  </h3>
                  <p className='mt-1 text-xs text-purple-200/70'>
                    {dateDisplay}
                  </p>
                  <p className='mt-2 text-[10px] text-purple-300'>
                    Ascended ✨
                  </p>
                </div>
              </div>
              <InfoSection />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return renderStyle();
}
