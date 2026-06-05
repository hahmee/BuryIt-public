import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * NavItem Component
 *
 * 사이드바/탭 네비게이션용 컴포넌트
 * - rounded-full 스타일
 * - active 상태 지원
 * - asChild 패턴으로 Link/button 모두 지원
 */

const navItemVariants = cva(
  'inline-flex items-center gap-3 rounded-full font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'text-zinc-400 hover:bg-zinc-800/50 hover:text-white data-[active=true]:bg-zinc-800 data-[active=true]:font-semibold data-[active=true]:text-white',
        ghost:
          'text-zinc-400 hover:text-white data-[active=true]:text-white data-[active=true]:font-semibold'
      },
      size: {
        default: 'px-4 py-3',
        sm: 'px-3 py-2 text-sm',
        xs: 'px-3 py-1.5 text-sm',
        icon: 'p-3 justify-center'
      },
      fullWidth: {
        true: 'w-full',
        false: ''
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      fullWidth: false
    }
  }
);

interface NavItemProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof navItemVariants> {
  /** 활성화 상태 */
  active?: boolean;
  /** 아이콘 (왼쪽에 표시) */
  icon?: React.ReactNode;
  /** asChild 패턴 - Link 등 다른 컴포넌트로 렌더링 */
  asChild?: boolean;
}

function NavItem({
  className,
  variant,
  size,
  fullWidth,
  active = false,
  icon,
  asChild = false,
  children,
  ...props
}: NavItemProps) {
  const Comp = asChild ? Slot : 'button';

  // asChild일 때 icon을 children과 함께 child 요소 안에 주입
  const content =
    asChild && React.isValidElement(children) ? (
      React.cloneElement(
        children as React.ReactElement<{ children?: React.ReactNode }>,
        {},
        icon,
        (children as React.ReactElement<{ children?: React.ReactNode }>).props
          .children
      )
    ) : (
      <>
        {icon}
        {children}
      </>
    );

  return (
    <Comp
      data-active={active}
      className={cn(navItemVariants({ variant, size, fullWidth, className }))}
      {...props}
    >
      {content}
    </Comp>
  );
}

export { NavItem, navItemVariants };
