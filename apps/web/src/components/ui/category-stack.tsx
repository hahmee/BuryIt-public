'use client';

import { CATEGORY_BY_ID, type CategoryId } from '@/constants/categories';
import { CategoryIcon } from './category-icon';

// CategoryKey는 CategoryId와 동일 (호환성 유지)
export type CategoryKey = CategoryId;

export interface CategoryStat {
  key: CategoryKey;
  count: number;
}

interface CategoryStackProps {
  categories: CategoryStat[];
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: {
    circle: 'h-7 w-7',
    icon: 14,
    badge: 'text-[8px] px-1 py-px -top-0.5 -right-1',
    spacing: '-space-x-1.5'
  },
  md: {
    circle: 'h-9 w-9',
    icon: 16,
    badge: 'text-[9px] px-1.5 py-0.5 -top-1 -right-1',
    spacing: '-space-x-2'
  },
  lg: {
    circle: 'h-11 w-11',
    icon: 20,
    badge: 'text-[10px] px-1.5 py-0.5 -top-1 -right-1',
    spacing: '-space-x-2.5'
  }
};

export function CategoryStack({ categories, size = 'md' }: CategoryStackProps) {
  const classes = sizeClasses[size];

  return (
    <div className={`flex ${classes.spacing}`}>
      {categories.map((cat, i) => {
        const category = CATEGORY_BY_ID[cat.key];
        if (!category) return null;

        return (
          <div
            key={cat.key}
            className='relative'
            style={{ zIndex: categories.length - i }}
          >
            <span
              className={`flex items-center justify-center rounded-full border-2 border-zinc-900 bg-zinc-800 text-zinc-200 ${classes.circle}`}
              title={category.label}
            >
              <CategoryIcon name={category.icon} size={classes.icon} />
            </span>
            <span
              className={`absolute min-w-[16px] rounded-full bg-orange-500 text-center leading-tight font-bold text-white ${classes.badge}`}
            >
              {cat.count >= 1000
                ? `${Math.floor(cat.count / 1000)}k`
                : cat.count}
            </span>
          </div>
        );
      })}
    </div>
  );
}
