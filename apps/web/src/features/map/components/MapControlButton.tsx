'use client';

/**
 * MapControlButton
 *
 * 지도 위에 떠 있는 플로팅 컨트롤 버튼
 * - Bury Here, Compass, My Location, Region Selector 등에 사용
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const mapControlButtonVariants = cva(
  'flex items-center justify-center shadow-lg transition-all',
  {
    variants: {
      variant: {
        // Desktop - dark 배경
        default:
          'rounded-xl bg-zinc-900/90 text-zinc-400 hover:bg-zinc-700 hover:text-white',
        active: 'rounded-xl bg-brand text-white',
        danger: 'rounded-xl bg-red-500 text-white hover:bg-red-600',
        // Mobile - white 배경
        light: 'rounded-full bg-white text-zinc-900',
        'light-brand': 'rounded-full bg-brand text-white',
        'light-danger': 'rounded-full bg-red-500 text-white'
      },
      size: {
        default: 'h-10 w-10',
        sm: 'h-8 w-8',
        md: 'h-11 w-11',
        lg: 'h-12 w-12'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

interface MapControlButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof mapControlButtonVariants> {
  /** 아이콘 */
  icon: React.ReactNode;
}

export function MapControlButton({
  className,
  variant,
  size,
  icon,
  ...props
}: MapControlButtonProps) {
  return (
    <button
      type='button'
      className={cn(mapControlButtonVariants({ variant, size, className }))}
      {...props}
    >
      {icon}
    </button>
  );
}
