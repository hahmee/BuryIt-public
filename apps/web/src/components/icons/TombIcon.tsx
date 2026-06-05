'use client';

import Image from 'next/image';

interface TombIconProps {
  size?:
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | '2xl'
    | '3xl'
    | '4xl'
    | '5xl'
    | '6xl'
    | '7xl'
    | '8xl';
  className?: string;
  gold?: boolean;
}

const SIZE_MAP = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 36,
  '5xl': 48,
  '6xl': 64,
  '7xl': 80,
  '8xl': 100
};

export function TombIcon({
  size = 'md',
  className = '',
  gold = false
}: TombIconProps) {
  const px = SIZE_MAP[size];
  const src = gold
    ? '/assets/grave_icons/tomb_gold.png'
    : '/assets/grave_icons/tomb.png';

  return (
    <Image
      src={src}
      alt='Tomb'
      width={px}
      height={px}
      className={`inline-block ${className}`}
    />
  );
}
