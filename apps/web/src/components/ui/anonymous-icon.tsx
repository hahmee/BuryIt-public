'use client';

import {
  Moon,
  Star,
  Cloud,
  Ghost,
  Flame,
  Sparkles,
  Skull,
  Heart,
  Feather,
  Leaf,
  Snowflake,
  Sun,
  Eye,
  Zap,
  Droplet,
  Wind,
  Mountain,
  Compass,
  User,
  type LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Icon name to component mapping
const iconMap: Record<string, LucideIcon> = {
  moon: Moon,
  star: Star,
  cloud: Cloud,
  ghost: Ghost,
  flame: Flame,
  sparkles: Sparkles,
  skull: Skull,
  heart: Heart,
  feather: Feather,
  leaf: Leaf,
  snowflake: Snowflake,
  sun: Sun,
  eye: Eye,
  zap: Zap,
  droplet: Droplet,
  wind: Wind,
  mountain: Mountain,
  compass: Compass
};

interface AnonymousIconProps {
  icon?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  isAuthor?: boolean;
  isAscended?: boolean;
}

const sizeClasses = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12'
};

const iconSizeClasses = {
  xs: 'h-3 w-3',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6'
};

export function AnonymousIcon({
  icon,
  size = 'md',
  className,
  isAuthor = false,
  isAscended = false
}: AnonymousIconProps) {
  const IconComponent = icon ? iconMap[icon] || User : User;

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full',
        sizeClasses[size],
        isAscended
          ? 'bg-gradient-to-br from-amber-400/20 to-amber-500/15 ring-2 ring-amber-400/50'
          : isAuthor
            ? 'bg-gradient-to-br from-violet-400/20 to-violet-500/15 ring-2 ring-violet-400/50'
            : 'bg-zinc-800 ring-1 ring-zinc-700',
        className
      )}
    >
      <IconComponent
        className={cn(
          iconSizeClasses[size],
          isAscended
            ? 'text-amber-400'
            : isAuthor
              ? 'text-violet-400'
              : 'text-zinc-400'
        )}
      />
    </div>
  );
}

export function getIconComponent(iconName?: string | null): LucideIcon {
  return iconName ? iconMap[iconName] || User : User;
}
