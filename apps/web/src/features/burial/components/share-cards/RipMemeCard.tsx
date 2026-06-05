'use client';

import type { ShareCardProps } from './types';

/**
 * RipMemeCard - 묘비 스타일 R.I.P. 카드
 * 실제 묘비 PNG 이미지 사용
 */
export function RipMemeCard({ data }: ShareCardProps) {
  const { title, deathDate, birthDate, imageUrl } = data;

  // 날짜 포맷팅
  const formatDate = (date: Date | string | undefined) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-zinc-950'>
      {/* 어두운 땅/흙 배경 */}
      <div
        className='absolute inset-0'
        style={{
          background: `
            linear-gradient(180deg,
              #0c0c0c 0%,
              #1a1510 40%,
              #1f1912 70%,
              #12100c 100%
            )
          `
        }}
      />

      {/* 묘비 컨테이너 - 카드 꽉 채우기 */}
      <div className='absolute inset-0 z-10 flex items-center justify-center'>
        {/* 묘비 이미지 + 텍스트 오버레이 */}
        <div className='relative h-full w-full'>
          {/* 묘비 PNG 이미지 - 카드 전체 채우기 */}
          <img
            src='/assets/share/gravestone.png'
            alt='Gravestone'
            className='h-full w-full scale-105 object-contain drop-shadow-2xl'
          />

          {/* 텍스트 오버레이 */}
          <div className='absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-12 pb-6'>
            {/* 타원형 초상화 - 이미지 있을 때만 */}
            {imageUrl && (
              <div
                className='relative mb-3 overflow-hidden rounded-full'
                style={{
                  width: '80px',
                  height: '100px'
                }}
              >
                {}
                <img
                  src={imageUrl}
                  alt='Memorial'
                  className='h-full w-full object-cover'
                  style={{
                    filter:
                      'grayscale(100%) sepia(20%) contrast(1.1) brightness(0.8)'
                  }}
                />
                {/* 새겨진 효과 오버레이 */}
                <div
                  className='pointer-events-none absolute inset-0 rounded-full'
                  style={{
                    boxShadow: `
                      inset 3px 3px 8px rgba(0,0,0,0.7),
                      inset -2px -2px 6px rgba(255,255,255,0.15)
                    `
                  }}
                />
              </div>
            )}

            {/* R.I.P. 텍스트 - 돌에 새긴 효과 */}
            <h1
              className='font-serif text-4xl font-black tracking-widest'
              style={{
                color: 'transparent',
                background: 'linear-gradient(180deg, #4a4035 0%, #2d2520 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                textShadow: `
                  2px 2px 1px rgba(255,255,255,0.15),
                  -1px -1px 1px rgba(0,0,0,0.8),
                  0 0 0 #3d3428
                `,
                letterSpacing: '0.15em'
              }}
            >
              R.I.P
            </h1>

            {/* 구분선 */}
            <div
              className='my-2 h-px w-20'
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(60,50,40,0.5), transparent)'
              }}
            />

            {/* 제목 (묘비명) - 최대 100자, 3줄까지 */}
            {title && (
              <p
                className='line-clamp-3 w-full text-center font-serif text-base leading-snug font-medium break-words'
                style={{
                  color: '#3d3428',
                  WebkitTextFillColor: '#3d3428',
                  textShadow: `
                    1px 1px 1px rgba(255,255,255,0.25),
                    -1px -1px 1px rgba(0,0,0,0.3)
                  `
                }}
              >
                {title}
              </p>
            )}

            {/* 날짜 */}
            <div className='mt-3 text-center'>
              <p
                className='font-serif text-xs'
                style={{
                  color: '#4a4035',
                  WebkitTextFillColor: '#4a4035',
                  textShadow:
                    '1px 1px 1px rgba(255,255,255,0.2), -1px -1px 1px rgba(0,0,0,0.25)'
                }}
              >
                {birthDate && deathDate
                  ? `${formatDate(birthDate)} — ${formatDate(deathDate)}`
                  : deathDate
                    ? formatDate(deathDate)
                    : new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 브랜딩 */}
      <div className='absolute right-0 bottom-5 left-0 flex items-center justify-center gap-1.5'>
        <img src='/assets/logos/logo.png' alt='BuryIt' className='h-4 w-4' />
        <span
          className='text-xs font-semibold'
          style={{
            background: 'linear-gradient(to right, #8b5cf6, #22d3ee)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
        >
          buryit.space
        </span>
      </div>

      {/* 비네팅 */}
      <div
        className='pointer-events-none absolute inset-0'
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)'
        }}
      />
    </div>
  );
}
