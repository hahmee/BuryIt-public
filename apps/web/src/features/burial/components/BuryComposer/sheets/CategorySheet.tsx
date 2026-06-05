'use client';

import { Button } from '@/components/ui/button';
import { CategoryIcon } from '@/components/ui/category-icon';
import {
  ResponsiveSheet,
  ResponsiveSheetContent,
  ResponsiveSheetFooter,
  ResponsiveSheetHeader,
  ResponsiveSheetTitle
} from '@/components/ui/responsive-sheet';
import { CATEGORIES, type CategoryId } from '@/constants/categories';

interface CategorySheetProps {
  isOpen: boolean;
  onClose: () => void;
  value?: CategoryId | null;
  onChange: (category: CategoryId | null) => void;
}

// 카테고리 목록
const CATEGORY_OPTIONS = CATEGORIES.map((cat) => ({
  id: cat.id,
  label: cat.label,
  icon: cat.icon,
  description: cat.description
}));

export function CategorySheet({
  isOpen,
  onClose,
  value,
  onChange
}: CategorySheetProps) {
  const handleSelect = (categoryId: CategoryId | null) => {
    onChange(categoryId);
    onClose();
  };

  return (
    <ResponsiveSheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ResponsiveSheetContent>
        <ResponsiveSheetHeader>
          <ResponsiveSheetTitle>What category?</ResponsiveSheetTitle>
        </ResponsiveSheetHeader>

        <div className='grid grid-cols-3 gap-2 px-4 pb-4'>
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.label}
              type='button'
              onClick={() => handleSelect(cat.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-4 transition-colors ${
                value === cat.id
                  ? 'bg-brand-muted text-brand ring-brand/50 ring-1'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              <CategoryIcon name={cat.icon} size={28} />
              <span className='text-xs font-medium'>{cat.label}</span>
            </button>
          ))}
        </div>

        <ResponsiveSheetFooter>
          <Button variant='outline-dark' onClick={onClose} className='w-full'>
            Cancel
          </Button>
        </ResponsiveSheetFooter>
      </ResponsiveSheetContent>
    </ResponsiveSheet>
  );
}
