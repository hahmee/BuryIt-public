'use client';

import type { ShareCardProps } from './types';

/**
 * GlitchMapCard - 글리치/VHS 스타일 카드
 * 삭제된 기억, 흑역사 느낌
 */
export function GlitchMapCard({ data }: ShareCardProps) {
  const { title, location } = data;

  // Mapbox Static API
  const getStaticMapUrl = () => {
    if (!location) return null;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const { lng, lat } = location;
    const style = 'dark-v11';
    const zoom = 14;
    const size = '400x500';

    return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${lng},${lat},${zoom}/${size}@2x?access_token=${token}`;
  };

  const mapUrl = getStaticMapUrl();

  // 글리치 텍스트 생성
  const glitchText = (text: string) => {
    const chars = '█▓▒░';
    return text
      .split('')
      .map((char, _i) =>
        Math.random() > 0.85
          ? chars[Math.floor(Math.random() * chars.length)]
          : char
      )
      .join('');
  };

  // 날짜
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });

  return (
    <div className='relative flex h-full w-full flex-col overflow-hidden bg-black'>
      {/* 지도 배경 */}
      {mapUrl && (
        <>
          {}
          <img
            src={mapUrl}
            alt='Glitch Map'
            className='absolute inset-0 h-full w-full object-cover opacity-60'
            crossOrigin='anonymous'
            style={{
              filter: 'saturate(0.3) contrast(1.2)'
            }}
          />

          {/* RGB 분리 효과 - 레드 */}
          {}
          <img
            src={mapUrl}
            alt=''
            className='absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-screen'
            crossOrigin='anonymous'
            style={{
              filter: 'saturate(0) brightness(1.2)',
              transform: 'translateX(-3px)',
              maskImage:
                'linear-gradient(180deg, transparent 20%, red 40%, transparent 60%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 20%, red 40%, transparent 60%)'
            }}
          />
        </>
      )}

      {/* 스캔라인 효과 */}
      <div
        className='pointer-events-none absolute inset-0 opacity-20'
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.8) 2px,
            rgba(0, 0, 0, 0.8) 4px
          )`
        }}
      />

      {/* VHS 노이즈 */}
      <div
        className='pointer-events-none absolute inset-0 opacity-10'
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
        }}
      />

      {/* 글리치 바 (랜덤 위치) */}
      <div
        className='pointer-events-none absolute right-0 left-0 h-8 bg-cyan-500/30'
        style={{ top: '23%', transform: 'translateX(5px)' }}
      />
      <div
        className='pointer-events-none absolute right-0 left-0 h-4 bg-red-500/20'
        style={{ top: '45%', transform: 'translateX(-8px)' }}
      />
      <div
        className='pointer-events-none absolute right-0 left-0 h-6 bg-fuchsia-500/20'
        style={{ top: '67%', transform: 'translateX(3px)' }}
      />

      {/* 컨텐츠 */}
      <div className='relative flex h-full flex-col p-5'>
        {/* 상단 헤더 */}
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <span className='inline-block h-3 w-3 animate-pulse rounded-full bg-red-500' />
            <span
              className='font-mono text-xs tracking-wider text-red-500'
              style={{ textShadow: '2px 0 #0ff, -2px 0 #f0f' }}
            >
              REC
            </span>
          </div>
          <span className='font-mono text-xs text-white/50'>{dateStr}</span>
        </div>

        {/* 메인 글리치 텍스트 영역 */}
        <div className='flex flex-1 flex-col items-center justify-center'>
          {/* CORRUPTED MEMORY */}
          <div
            className='mb-6 font-mono text-xs tracking-[0.3em] text-cyan-400/80'
            style={{ textShadow: '1px 0 #f0f, -1px 0 #0ff' }}
          >
            ▓▒░ CORRUPTED_MEMORY ░▒▓
          </div>

          {/* 에러 박스 */}
          <div className='relative w-full max-w-[200px]'>
            {/* 글리치 테두리 */}
            <div
              className='absolute inset-0 border border-red-500/50'
              style={{ transform: 'translate(3px, 3px)' }}
            />
            <div
              className='absolute inset-0 border border-cyan-500/50'
              style={{ transform: 'translate(-3px, -3px)' }}
            />

            {/* 메인 박스 */}
            <div className='relative border border-white/30 bg-black/60 p-4 backdrop-blur-sm'>
              <div className='text-center'>
                <div className='mb-2 font-mono text-[10px] text-red-400'>
                  ERROR_0x4D454D
                </div>
                <div
                  className='font-mono text-lg font-bold text-white'
                  style={{ textShadow: '2px 0 #f00, -2px 0 #0ff' }}
                >
                  DELETED
                </div>
                <div className='mt-2 text-xs text-white/50'>FILE_NOT_FOUND</div>
              </div>
            </div>
          </div>

          {/* 위치 마커 */}
          <div className='mt-6 flex items-center gap-2'>
            <span className='text-red-500'>◉</span>
            <span
              className='font-mono text-xs text-white/60'
              style={{ textShadow: '1px 0 #f0f' }}
            >
              {location?.name
                ? glitchText(location.name.split(',')[0])
                : 'LOC_ERR0R'}
            </span>
          </div>
        </div>

        {/* 제목 (글리치 처리) */}
        {title && (
          <div className='mt-4 text-center'>
            <p
              className='font-mono text-sm text-white/80'
              style={{ textShadow: '1px 0 #0ff, -1px 0 #f0f' }}
            >
              "{glitchText(title)}"
            </p>
          </div>
        )}

        {/* 하단 정보 */}
        <div className='mt-4 flex items-center justify-between border-t border-white/10 pt-3'>
          <div className='font-mono text-[10px] text-white/40'>
            PLAYBACK_ERROR
          </div>
          <div className='flex items-center gap-1'>
            <div className='h-2 w-2 bg-red-500' />
            <div className='h-2 w-2 bg-white/20' />
            <div className='h-2 w-2 bg-white/20' />
          </div>
        </div>

        {/* VHS 타임코드 */}
        <div className='mt-2 text-center font-mono text-[10px] text-green-500/60'>
          00:00:00:00
        </div>
      </div>

      {/* 비네팅 */}
      <div
        className='pointer-events-none absolute inset-0'
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.8) 100%)'
        }}
      />

      {/* BuryIt 워터마크 */}
      <div className='absolute right-3 bottom-3'>
        <span
          className='font-mono text-[10px] tracking-wide text-white/30'
          style={{ textShadow: '1px 0 #f0f, -1px 0 #0ff' }}
        >
          buryit.space
        </span>
      </div>
    </div>
  );
}
