import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
        destructive:
          'bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
        // 새 미니멀 스타일 (다크모드 최적화)
        primary:
          'rounded-full bg-zinc-100 text-zinc-900 font-semibold hover:bg-white',
        'outline-dark':
          'rounded-full border border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 bg-transparent',
        'link-muted':
          'text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline bg-transparent',
        // 브랜드 색상 (Violet)
        brand:
          'rounded-full bg-brand text-brand-foreground font-semibold hover:bg-brand-hover shadow-sm shadow-brand/25',
        'brand-outline':
          'rounded-full border border-brand/50 text-brand bg-transparent hover:bg-brand-muted hover:border-brand',
        // Ascended 테마 (Gold)
        gold: 'rounded-full bg-brand-gold text-zinc-900 font-semibold hover:bg-brand-gold/90 shadow-sm shadow-brand-gold/25',
        'gold-outline':
          'rounded-full border border-brand-gold/50 text-brand-gold bg-transparent hover:bg-brand-gold-muted hover:border-brand-gold',
        // Social share buttons (색상은 className으로)
        social: 'rounded-2xl transition-transform hover:scale-105',
        // Icon ghost button (헤더/사이드바용)
        'icon-ghost':
          'rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white bg-transparent'
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-11 sm:size-9',
        // 모바일 친화적 사이즈 (최소 44px)
        pill: 'h-11 px-6 py-3',
        'pill-sm': 'h-10 px-5 py-2.5',
        'pill-lg': 'h-12 px-8 py-3 text-base',
        // 모바일 아이콘 버튼 (44px) - 명시적 사용
        'icon-mobile': 'size-11',
        // Social share button sizes
        'social-sm': 'size-11',
        'social-md': 'size-14'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot='button'
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
