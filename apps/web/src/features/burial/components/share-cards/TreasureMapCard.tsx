'use client';

import type { ShareCardProps } from './types';

/**
 * TreasureMapCard - 보물지도 스타일 카드
 * 빈티지 종이 텍스처 + X 마크 + 미스터리한 느낌
 */
export function TreasureMapCard({ data }: ShareCardProps) {
  const { title, location } = data;

  // Mapbox Static API - outdoors 스타일 (지형 느낌)
  const getStaticMapUrl = () => {
    if (!location) return null;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const { lng, lat } = location;
    // outdoors 스타일이 지형도 느낌
    const style = 'outdoors-v12';
    const zoom = 12;
    const size = '400x500';

    // 마커 없이 지도만 (X 마크는 오버레이로)
    return `https://api.mapbox.com/styles/v1/mapbox/${style}/static/${lng},${lat},${zoom}/${size}@2x?access_token=${token}`;
  };

  const mapUrl = getStaticMapUrl();

  // 좌표 포맷팅 (옛날 스타일)
  const formatCoordinate = (value: number, isLat: boolean) => {
    const direction = isLat ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
    const degrees = Math.floor(Math.abs(value));
    const minutes = Math.floor((Math.abs(value) - degrees) * 60);
    return `${degrees}°${minutes}'${direction}`;
  };

  return (
    <div className='relative flex h-full w-full flex-col overflow-hidden'>
      {/* 빈티지 종이 배경 - 실제 텍스처 이미지 */}
      <div
        className='absolute inset-0'
        style={{
          backgroundImage: `url('/assets/textures/wooden-floor-background.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* 가장자리 번짐 효과 */}
      <div
        className='absolute inset-0'
        style={{
          boxShadow: 'inset 0 0 60px rgba(139, 109, 76, 0.5)'
        }}
      />

      {/* 접힌 자국 */}
      <div className='absolute top-1/2 right-0 left-0 h-px bg-amber-900/20' />
      <div className='absolute top-0 bottom-0 left-1/2 w-px bg-amber-900/20' />

      {/* 컨텐츠 */}
      <div className='relative flex h-full flex-col p-5'>
        {/* 상단 타이틀 - 바랜 빈티지 스타일 */}
        <div className='mb-4 text-center'>
          <h1
            className='font-serif text-4xl font-black tracking-tighter'
            style={{
              color: '#8B5A3A',
              opacity: 0.65,
              mixBlendMode: 'multiply',
              textShadow:
                '2px 2px 1px rgba(255,250,240,0.4), -1px -1px 0px rgba(139,90,58,0.1)',
              letterSpacing: '-0.02em',
              filter: 'blur(0.2px)'
            }}
          >
            HERE LIES
          </h1>
        </div>

        {/* 지도 영역 */}
        <div className='relative flex-1 overflow-hidden'>
          {/* 지도 컨테이너 */}
          <div className='relative h-full w-full'>
            {mapUrl ? (
              <>
                {/* 지도 이미지 */}
                {}
                <img
                  src={mapUrl}
                  alt='Treasure Map'
                  className='h-full w-full object-cover'
                  crossOrigin='anonymous'
                  style={{
                    filter: 'sepia(60%) contrast(90%) brightness(95%)'
                  }}
                />

                {/* 세피아/빈티지 오버레이 */}
                <div
                  className='absolute inset-0'
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(212, 196, 168, 0.3) 0%, rgba(180, 160, 120, 0.4) 100%)',
                    mixBlendMode: 'multiply'
                  }}
                />

                {/* X 마크 - 여러번 덧칠한 느낌 */}
                <div className='absolute inset-0 flex items-center justify-center'>
                  <svg
                    width='55'
                    height='55'
                    viewBox='0 0 55 55'
                    style={{
                      mixBlendMode: 'multiply',
                      filter: 'drop-shadow(1px 1px 1px rgba(80, 20, 5, 0.25))'
                    }}
                  >
                    {/* 첫 번째 대각선 - 1차 */}
                    <path
                      d='M 8 7 Q 16 15, 27 27 Q 38 39, 47 48'
                      stroke='#7B1800'
                      strokeWidth='5'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.7'
                    />
                    {/* 첫 번째 대각선 - 2차 덧칠 */}
                    <path
                      d='M 10 9 Q 18 17, 28 28 Q 37 37, 45 46'
                      stroke='#6B1500'
                      strokeWidth='6'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.8'
                    />
                    {/* 첫 번째 대각선 - 3차 덧칠 */}
                    <path
                      d='M 7 10 Q 15 18, 26 26 Q 36 36, 46 47'
                      stroke='#5B1200'
                      strokeWidth='4'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.6'
                    />
                    {/* 두 번째 대각선 - 1차 */}
                    <path
                      d='M 47 7 Q 38 16, 27 27 Q 16 38, 8 47'
                      stroke='#7B1800'
                      strokeWidth='5'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.7'
                    />
                    {/* 두 번째 대각선 - 2차 덧칠 */}
                    <path
                      d='M 45 9 Q 37 17, 28 28 Q 18 38, 10 46'
                      stroke='#6B1500'
                      strokeWidth='6'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.8'
                    />
                    {/* 두 번째 대각선 - 3차 덧칠 */}
                    <path
                      d='M 48 10 Q 39 18, 28 26 Q 17 36, 9 45'
                      stroke='#5B1200'
                      strokeWidth='4'
                      strokeLinecap='round'
                      fill='none'
                      opacity='0.6'
                    />
                  </svg>
                </div>

                {/* 장소명 (X 마크 위) */}
                {location?.name && (
                  <div
                    className='absolute top-1/2 right-0 left-0 -translate-y-16 text-center'
                    style={{
                      mixBlendMode: 'multiply'
                    }}
                  >
                    <span
                      className='font-serif text-sm italic'
                      style={{
                        color: '#8B5A3A',
                        opacity: 0.6,
                        textShadow: '1px 1px 0px rgba(255,250,240,0.4)',
                        filter: 'blur(0.2px)'
                      }}
                    >
                      {location.name.split(',')[0]}
                    </span>
                  </div>
                )}

                {/* 나침반 장식 (우측 상단) */}
                <div className='absolute top-3 right-3 h-10 w-10 opacity-70'>
                  <svg viewBox='0 0 40 40' className='h-full w-full'>
                    <circle
                      cx='20'
                      cy='20'
                      r='18'
                      fill='none'
                      stroke='#5C4033'
                      strokeWidth='1'
                    />
                    <circle
                      cx='20'
                      cy='20'
                      r='15'
                      fill='none'
                      stroke='#5C4033'
                      strokeWidth='0.5'
                    />
                    <path
                      d='M20 5 L20 12 M20 28 L20 35 M5 20 L12 20 M28 20 L35 20'
                      stroke='#5C4033'
                      strokeWidth='1'
                    />
                    <path d='M20 8 L17 20 L20 23 L23 20 Z' fill='#8B2500' />
                    <path d='M20 32 L17 20 L20 17 L23 20 Z' fill='#5C4033' />
                    <text
                      x='20'
                      y='6'
                      textAnchor='middle'
                      fontSize='5'
                      fill='#5C4033'
                      fontFamily='serif'
                    >
                      N
                    </text>
                  </svg>
                </div>
              </>
            ) : (
              <div className='flex h-full items-center justify-center bg-amber-100/50 text-amber-900/50'>
                <span className='font-serif text-sm italic'>
                  Unknown Territory
                </span>
              </div>
            )}
          </div>

          {/* 테두리 선 - 2라인 */}
          <div
            className='pointer-events-none absolute inset-0 z-20 border'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.6,
              mixBlendMode: 'multiply'
            }}
          />
          <div
            className='pointer-events-none absolute inset-1.5 z-20 border'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.4,
              mixBlendMode: 'multiply'
            }}
          />

          {/* 모서리 장식 - L자 코너 (바깥 라인에 맞춤) */}
          {/* 좌상단 */}
          <div
            className='pointer-events-none absolute top-0 left-0 z-20 h-5 w-5 border-t-4 border-l-4'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.6,
              mixBlendMode: 'multiply'
            }}
          />
          {/* 우상단 */}
          <div
            className='pointer-events-none absolute top-0 right-0 z-20 h-5 w-5 border-t-4 border-r-4'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.6,
              mixBlendMode: 'multiply'
            }}
          />
          {/* 좌하단 */}
          <div
            className='pointer-events-none absolute bottom-0 left-0 z-20 h-5 w-5 border-b-4 border-l-4'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.6,
              mixBlendMode: 'multiply'
            }}
          />
          {/* 우하단 */}
          <div
            className='pointer-events-none absolute right-0 bottom-0 z-20 h-5 w-5 border-r-4 border-b-4'
            style={{
              borderColor: '#8B5A3A',
              opacity: 0.6,
              mixBlendMode: 'multiply'
            }}
          />
        </div>

        {/* 제목 (묘비명) */}
        {title && (
          <div className='mt-4 text-center'>
            <p
              className='font-serif text-sm leading-relaxed italic'
              style={{
                color: '#4A3728',
                mixBlendMode: 'multiply',
                textShadow:
                  '1px 1px 0px rgba(255,250,240,0.4), -0.5px -0.5px 0px rgba(74,55,40,0.2)'
              }}
            >
              "{title}"
            </p>
          </div>
        )}

        {/* 좌표 */}
        {location && (
          <div className='mt-3 text-center'>
            <p
              className='font-mono text-xs tracking-wider'
              style={{
                color: '#6B4423',
                mixBlendMode: 'multiply',
                textShadow: '0.5px 0.5px 0px rgba(255,250,240,0.3)'
              }}
            >
              {formatCoordinate(location.lat, true)} ·{' '}
              {formatCoordinate(location.lng, false)}
            </p>
          </div>
        )}

        {/* 하단 장식 + BuryIt */}
        <div className='mt-4 flex items-center justify-center gap-2'>
          <span
            style={{
              color: '#5C4033',
              mixBlendMode: 'multiply',
              textShadow: '1px 1px 0px rgba(255,250,240,0.4)'
            }}
          >
            ☠
          </span>
          <div className='h-px w-16 bg-amber-900/30' />
          <span
            className='font-serif text-xs tracking-widest'
            style={{
              color: '#5C4033',
              mixBlendMode: 'multiply',
              textShadow:
                '1px 1px 0px rgba(255,250,240,0.5), -0.5px -0.5px 0px rgba(92,64,51,0.3)'
            }}
          >
            buryit.space
          </span>
          <div className='h-px w-16 bg-amber-900/30' />
          <span
            style={{
              color: '#5C4033',
              mixBlendMode: 'multiply',
              textShadow: '1px 1px 0px rgba(255,250,240,0.4)'
            }}
          >
            ☠
          </span>
        </div>
      </div>
    </div>
  );
}
