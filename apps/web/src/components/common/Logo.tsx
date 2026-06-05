'use client';

import Image from 'next/image';
import Link from 'next/link';

const LOGO_SRC = '/assets/logos/logo.png';

interface LogoProps {
  size?: number;
  showText?: boolean;
  textSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  href?: string;
  className?: string;
}

const textSizeMap = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl'
};

export function Logo({
  size = 28,
  showText = true,
  textSize = 'lg',
  href = '/',
  className = ''
}: LogoProps) {
  const content = (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Image
        src={LOGO_SRC}
        alt='BuryIt'
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
      {showText && (
        <span
          className={`bg-gradient-to-r from-violet-500 to-cyan-400 bg-clip-text ${textSizeMap[textSize]} text-transparent`}
          style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}
        >
          BuryIt
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
