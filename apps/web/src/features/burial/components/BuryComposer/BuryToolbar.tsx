'use client';

import { Calendar, FolderOpen, Hash, ImageIcon, MapPin } from 'lucide-react';

interface BuryToolbarProps {
  // 현재 선택된 값들
  hasDate: boolean;
  hasLocation: boolean;
  hasCategory: boolean;
  tagCount: number;
  hasImage: boolean;

  // 에러 표시 상태
  showErrors?: boolean;

  // 시트 열기 핸들러
  onOpenDateSheet: () => void;
  onOpenLocationSheet: () => void;
  onOpenCategorySheet: () => void;
  onOpenTagSheet: () => void;
  onImageClick: () => void;
}

export function BuryToolbar({
  hasDate,
  hasLocation,
  hasCategory,
  tagCount,
  hasImage,
  showErrors,
  onOpenDateSheet,
  onOpenLocationSheet,
  onOpenCategorySheet,
  onOpenTagSheet,
  onImageClick
}: BuryToolbarProps) {
  return (
    <div className='flex flex-wrap items-center gap-1 sm:gap-2'>
      <ToolbarButton
        icon={Calendar}
        isActive={hasDate}
        hasError={showErrors && !hasDate}
        onClick={onOpenDateSheet}
        label='Date'
        required
      />
      <ToolbarButton
        icon={MapPin}
        isActive={hasLocation}
        hasError={showErrors && !hasLocation}
        onClick={onOpenLocationSheet}
        label='Location'
        required
      />
      <ToolbarButton
        icon={FolderOpen}
        isActive={hasCategory}
        hasError={showErrors && !hasCategory}
        onClick={onOpenCategorySheet}
        label='Category'
        required
      />
      <ToolbarButton
        icon={Hash}
        isActive={tagCount > 0}
        onClick={onOpenTagSheet}
        label='Tags'
        badge={tagCount > 0 ? tagCount : undefined}
      />
      <ToolbarButton
        icon={ImageIcon}
        isActive={hasImage}
        onClick={onImageClick}
        label='Image'
      />
    </div>
  );
}

interface ToolbarButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  hasError?: boolean;
  onClick: () => void;
  label: string;
  badge?: number;
  required?: boolean;
}

function ToolbarButton({
  icon: Icon,
  isActive,
  hasError,
  onClick,
  label,
  badge,
  required
}: ToolbarButtonProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={`relative flex items-center gap-1.5 rounded-full p-2.5 transition-colors sm:gap-2 sm:rounded-full sm:px-3 sm:py-2 ${
        hasError
          ? 'bg-red-500/10 text-red-400 ring-1 ring-red-400/50'
          : isActive
            ? 'bg-brand-muted text-brand'
            : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
      }`}
      title={label}
    >
      <Icon className='h-5 w-5' />
      <span className='hidden text-sm font-medium sm:inline'>
        {label}
        {required && !isActive && <span className='text-red-400'>*</span>}
      </span>
      {badge !== undefined && (
        <span className='bg-brand absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-medium text-white sm:static sm:ml-0.5 sm:h-5 sm:w-5 sm:text-xs'>
          {badge}
        </span>
      )}
    </button>
  );
}
