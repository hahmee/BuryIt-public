import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * Chip Component
 *
 * 다양한 용도의 칩/태그 UI를 위한 통합 컴포넌트
 *
 * Variants (브랜드 색상 CSS 변수 사용):
 * - default: 기본 zinc 칩 (날짜, 위치 등)
 * - muted: 은은한 스타일, 호버 시 브랜드 색상 (피드 상세 해시태그)
 * - brand: 브랜드 기본색 (violet)
 * - hashtag: 보조 색상 (cyan, #태그용)
 * - category: 브랜드색 (카테고리용)
 * - filter: 브랜드색 (필터 칩)
 * - search: blue 테마 (검색어)
 * - gold: Ascended 테마 (amber/gold)
 * - amber: (legacy) gold와 동일
 *
 * Sizes:
 * - xs: 아주 작은 크기 (10px, 리스트 카드 등)
 * - sm: 작은 크기 (trending 등)
 * - default: 기본 크기
 *
 * Note: asChild 사용 시 icon/onRemove는 지원되지 않음
 */

const chipVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-zinc-800/50 text-zinc-400',
        muted: 'bg-white/5 text-white/50 hover:bg-brand-muted hover:text-brand',
        subtle: 'bg-white/10 text-white/70',
        // 브랜드 색상 사용
        brand: 'bg-brand-muted text-brand',
        hashtag: 'bg-brand-secondary-muted text-brand-secondary',
        category: 'bg-brand-muted text-brand',
        filter: 'bg-brand-muted text-brand',
        author: 'bg-violet-500/20 text-violet-400',
        search: 'bg-blue-500/20 text-blue-400',
        // Ascended 테마
        gold: 'bg-brand-gold-muted text-brand-gold',
        // Legacy - 기존 amber 유지 (점진적 마이그레이션)
        amber: 'bg-brand-gold-muted text-brand-gold'
      },
      size: {
        '2xs': 'px-1 py-0.5 text-[10px]',
        xs: 'px-2 py-0.5 text-[10px]',
        sm: 'px-2.5 py-1 text-xs',
        default: 'px-3 py-1 text-sm'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

interface ChipProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof chipVariants> {
  /** 삭제 버튼 클릭 시 호출 */
  onRemove?: () => void;
  /** 아이콘 (왼쪽에 표시) */
  icon?: React.ReactNode;
  /** asChild 패턴 지원 */
  asChild?: boolean;
}

function Chip({
  className,
  variant,
  size,
  onRemove,
  icon,
  asChild = false,
  children,
  ...props
}: ChipProps) {
  // X 버튼 색상 (variant에 따라)
  const removeButtonStyles = {
    default: 'text-zinc-500 hover:text-white hover:bg-zinc-700',
    muted: 'text-white/40 hover:text-white hover:bg-white/10',
    subtle: 'text-white/50 hover:text-white hover:bg-white/20',
    brand: 'text-brand hover:text-white hover:bg-brand/30',
    hashtag:
      'text-brand-secondary hover:text-white hover:bg-brand-secondary/30',
    category: 'text-brand hover:text-white hover:bg-brand/30',
    filter: 'text-brand hover:text-white hover:bg-brand/30',
    author: 'text-violet-300 hover:text-white hover:bg-violet-500/30',
    search: 'text-blue-300 hover:text-white hover:bg-blue-500/30',
    gold: 'text-brand-gold hover:text-white hover:bg-brand-gold/30',
    amber: 'text-brand-gold hover:text-white hover:bg-brand-gold/30'
  };

  // asChild일 때는 children을 그대로 전달 (icon/onRemove는 지원 안함)
  if (asChild && React.isValidElement(children)) {
    return (
      <Slot
        className={cn(chipVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <span className={cn(chipVariants({ variant, size, className }))} {...props}>
      {icon}
      <span className='max-w-32 truncate'>{children}</span>
      {onRemove && (
        <button
          type='button'
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            'ml-0.5 rounded-full p-0.5 transition-colors',
            removeButtonStyles[variant || 'default']
          )}
        >
          <X className='h-3 w-3' />
        </button>
      )}
    </span>
  );
}

/**
 * ToggleChip Component
 *
 * 클릭 가능한 토글 칩 (정렬 버튼, 해시태그 선택 등)
 *
 * Variants (브랜드 색상 CSS 변수 사용):
 * - default: 기본 zinc (rounded-full)
 * - brand: 브랜드색 (활성화 시 violet)
 * - hashtag: 보조색 (활성화 시 cyan)
 * - sort: 정렬 버튼용 (배경 없음 → 활성화 시 zinc-700)
 */

const toggleChipVariants = cva(
  'inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'rounded-full bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200',
        brand:
          'rounded-full bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200 data-[active=true]:bg-brand-muted data-[active=true]:text-brand',
        hashtag:
          'rounded-full bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700/50 hover:text-zinc-200 data-[active=true]:bg-brand-secondary-muted data-[active=true]:text-brand-secondary',
        sort: 'rounded-full text-zinc-400 hover:text-white data-[active=true]:bg-zinc-700 data-[active=true]:text-white'
      },
      size: {
        sm: 'px-2.5 py-1 text-xs',
        default: 'px-3 py-1.5 text-sm',
        // 아이콘만 있는 정렬 버튼용
        icon: 'p-2 rounded'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

interface ToggleChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof toggleChipVariants> {
  /** 활성화 상태 */
  active?: boolean;
  /** 아이콘 (왼쪽에 표시) */
  icon?: React.ReactNode;
}

function ToggleChip({
  className,
  variant,
  size,
  active = false,
  icon,
  children,
  ...props
}: ToggleChipProps) {
  return (
    <button
      type='button'
      data-active={active}
      className={cn(toggleChipVariants({ variant, size, className }))}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

export { Chip, ToggleChip, chipVariants, toggleChipVariants };
