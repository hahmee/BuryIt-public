'use client';

import type { ShareCardProps } from './types';

/**
 * MapStampCard - 빈티지 고무 도장 스타일 카드
 * 지도 배경 + BURIED 스탬프 오버레이 (그런지 효과)
 */
export function MapStampCard({ data }: ShareCardProps) {
  const { title, location } = data;

  // Mapbox Static API - 위성 사진 스타일
  const getStaticMapUrl = () => {
    if (!location) return null;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const { lng, lat } = location;
    const style = 'dark-v11';
    const zoom = 13;
    const size = '400x600';

    return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${lng},${lat},${zoom}/${size}@2x?access_token=${token}`;
  };

  const mapUrl = getStaticMapUrl();

  return (
    <div className='relative flex h-full w-full flex-col overflow-hidden bg-zinc-950'>
      {/* 지도 풀 배경 */}
      {mapUrl ? (
        <>
          {}
          <img
            src={mapUrl}
            alt='Location Map'
            className='absolute inset-0 h-full w-full object-cover'
            crossOrigin='anonymous'
          />

          {/* 약간의 어둡게 오버레이 */}
          <div className='absolute inset-0 bg-black/30' />

          {/* 비네팅 효과 */}
          <div
            className='absolute inset-0'
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%)'
            }}
          />
        </>
      ) : (
        <div className='absolute inset-0 bg-zinc-900' />
      )}

      {/* 스탬프 오버레이 */}
      <div className='relative flex h-full flex-col items-center justify-center p-6'>
        {/* BURIED 스탬프 이미지 스타일 */}
        <div
          className='relative'
          style={{
            transform: 'rotate(-15deg)',
            width: '220px',
            height: '220px'
          }}
        >
          {/* 외곽 원 - 두꺼운 테두리 */}
          <svg className='absolute inset-0 h-full w-full' viewBox='0 0 200 200'>
            {/* 그런지 효과를 위한 필터 */}
            <defs>
              <filter id='grunge' x='-20%' y='-20%' width='140%' height='140%'>
                <feTurbulence
                  type='fractalNoise'
                  baseFrequency='0.04'
                  numOctaves='5'
                  result='noise'
                />
                <feDisplacementMap
                  in='SourceGraphic'
                  in2='noise'
                  scale='3'
                  xChannelSelector='R'
                  yChannelSelector='G'
                />
              </filter>
              <mask id='stampMask'>
                <rect width='200' height='200' fill='white' />
                {/* 랜덤 구멍들 */}
                <circle cx='30' cy='45' r='8' fill='black' />
                <circle cx='170' cy='60' r='6' fill='black' />
                <circle cx='50' cy='150' r='7' fill='black' />
                <circle cx='160' cy='140' r='5' fill='black' />
                <circle cx='100' cy='30' r='4' fill='black' />
                <circle cx='85' cy='175' r='6' fill='black' />
                <ellipse cx='140' cy='170' rx='10' ry='5' fill='black' />
                <ellipse cx='25' cy='100' rx='5' ry='8' fill='black' />
              </mask>
            </defs>

            {/* 외곽 원 */}
            <circle
              cx='100'
              cy='100'
              r='90'
              fill='none'
              stroke='#DC2626'
              strokeWidth='12'
              mask='url(#stampMask)'
              filter='url(#grunge)'
              opacity='0.75'
            />

            {/* 내부 원 */}
            <circle
              cx='100'
              cy='100'
              r='72'
              fill='none'
              stroke='#DC2626'
              strokeWidth='4'
              mask='url(#stampMask)'
              filter='url(#grunge)'
              opacity='0.7'
            />
          </svg>

          {/* BURIED 텍스트 - 메인 */}
          <div
            className='absolute inset-0 flex items-center justify-center'
            style={{ filter: 'url(#grunge)' }}
          >
            <span
              className='font-black tracking-wider'
              style={{
                color: '#DC2626',
                fontSize: '42px',
                opacity: 0.85,
                textShadow: '1px 1px 0px rgba(0,0,0,0.15)'
              }}
            >
              BURIED
            </span>
          </div>

          {/* 날짜 텍스트 (상단) */}
          <div
            className='absolute inset-0 flex items-start justify-center pt-6'
            style={{ filter: 'url(#grunge)' }}
          >
            <span
              className='font-mono text-xs font-bold tracking-widest'
              style={{
                color: '#DC2626',
                opacity: 0.7
              }}
            >
              {new Date()
                .toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric'
                })
                .toUpperCase()}
            </span>
          </div>

          {/* BURIED 텍스트 - 대각선 중복 (위쪽) */}
          <div
            className='absolute inset-0 flex items-center justify-center'
            style={{
              filter: 'url(#grunge)',
              transform: 'rotate(35deg) translateY(-60px)'
            }}
          >
            <span
              className='font-black tracking-wider'
              style={{
                color: '#DC2626',
                fontSize: '24px',
                opacity: 0.5
              }}
            >
              BURIED
            </span>
          </div>

          {/* BURIED 텍스트 - 대각선 중복 (아래쪽) */}
          <div
            className='absolute inset-0 flex items-center justify-center'
            style={{
              filter: 'url(#grunge)',
              transform: 'rotate(-40deg) translateY(55px)'
            }}
          >
            <span
              className='font-black tracking-wider'
              style={{
                color: '#DC2626',
                fontSize: '20px',
                opacity: 0.4
              }}
            >
              BURIED
            </span>
          </div>

          {/* 추가 그런지 오버레이 */}
          <div
            className='absolute inset-0 rounded-full opacity-15'
            style={{
              background: `
                radial-gradient(ellipse at 20% 30%, rgba(220, 38, 38, 0.3) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 70%, rgba(220, 38, 38, 0.2) 0%, transparent 40%),
                radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0, 0, 0, 0.1) 100%)
              `
            }}
          />
        </div>

        {/* 타이틀 (하단) */}
        {title && (
          <div
            className='absolute right-0 bottom-12 left-0 text-center'
            style={{ transform: 'rotate(-3deg)' }}
          >
            <p className='mx-6 text-sm font-medium text-white/90 drop-shadow-lg'>
              "{title}"
            </p>
          </div>
        )}

        {/* 좌표 + 장소명 (상단) */}
        {location && (
          <div className='absolute top-6 right-6 text-right'>
            {location.name && (
              <p className='text-xs font-medium text-white/80'>
                {location.name.split(',')[0]}
              </p>
            )}
            <p className='font-mono text-[10px] text-white/50'>
              {location.lat.toFixed(4)}°{location.lat >= 0 ? 'N' : 'S'}
            </p>
            <p className='font-mono text-[10px] text-white/50'>
              {location.lng.toFixed(4)}°{location.lng >= 0 ? 'E' : 'W'}
            </p>
          </div>
        )}

        {/* BuryIt 워터마크 - TreasureMap과 동일 스타일 */}
        <div className='absolute right-4 bottom-4'>
          <span
            className='font-serif text-xs tracking-widest'
            style={{
              color: 'rgba(255,255,255,0.5)'
            }}
          >
            buryit.space
          </span>
        </div>
      </div>
    </div>
  );
}
