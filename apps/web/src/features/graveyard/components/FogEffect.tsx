'use client';

export function FogEffect() {
  return (
    <>
      {/* Fog Layer 1 - Bottom, slow */}
      <div
        className='pointer-events-none absolute right-0 bottom-0 left-0 h-64 opacity-40'
        style={{
          background:
            'linear-gradient(to top, rgba(39, 39, 42, 0.8) 0%, transparent 100%)',
          animation: 'fogMove1 30s ease-in-out infinite'
        }}
      />

      {/* Fog Layer 2 - Middle, medium */}
      <div
        className='pointer-events-none absolute right-0 bottom-20 left-0 h-48 opacity-25'
        style={{
          background:
            'linear-gradient(to top, rgba(63, 63, 70, 0.6) 0%, transparent 100%)',
          animation: 'fogMove2 20s ease-in-out infinite',
          animationDelay: '-5s'
        }}
      />

      {/* Fog Layer 3 - Floating patches */}
      <div
        className='pointer-events-none absolute bottom-32 left-0 h-32 w-full opacity-20'
        style={{
          background:
            'radial-gradient(ellipse 100% 50% at 50% 100%, rgba(82, 82, 91, 0.5) 0%, transparent 70%)',
          animation: 'fogMove3 25s ease-in-out infinite',
          animationDelay: '-10s'
        }}
      />

      {/* CSS Keyframes */}
      <style jsx>{`
        @keyframes fogMove1 {
          0%,
          100% {
            transform: translateX(-5%);
          }
          50% {
            transform: translateX(5%);
          }
        }

        @keyframes fogMove2 {
          0%,
          100% {
            transform: translateX(3%);
          }
          50% {
            transform: translateX(-3%);
          }
        }

        @keyframes fogMove3 {
          0%,
          100% {
            transform: translateX(-8%) scaleX(1.1);
            opacity: 0.2;
          }
          50% {
            transform: translateX(8%) scaleX(0.9);
            opacity: 0.15;
          }
        }
      `}</style>
    </>
  );
}
