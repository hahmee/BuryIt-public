'use client';

import {
  HeartBreak,
  Skull,
  SmileyNervous,
  SmileySad,
  Lock,
  Star,
  Butterfly,
  Flame,
  DotsThree,
  Question,
  type IconProps
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<string, React.ComponentType<IconProps>> = {
  HeartBreak,
  Skull,
  SmileyNervous,
  SmileySad,
  Lock,
  Star,
  Butterfly,
  Flame,
  DotsThree,
  Question
};

interface CategoryIconProps extends Omit<IconProps, 'ref'> {
  /** Icon name (PascalCase, matching Phosphor icon name) */
  name: string;
}

export function CategoryIcon({
  name,
  className,
  size = 20,
  weight = 'regular',
  ...props
}: CategoryIconProps) {
  const Icon = ICON_MAP[name] || Question;
  return (
    <Icon className={cn(className)} size={size} weight={weight} {...props} />
  );
}
