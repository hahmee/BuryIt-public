'use client';

/**
 * TombstoneDetailPanel
 *
 * MapView 사이드바용 묘비 상세 뷰 패널
 * - 전체 정보 표시
 * - 댓글 섹션
 * - 소유자 액션 (Ascend, Edit, Delete)
 */

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Sparkles,
  Loader2,
  ChevronRight,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedDetailContent } from '@/features/feed/components/FeedDetailContent';
import { FeedDetailActions } from '@/features/feed/components/FeedDetailActions';
import { CommentSection } from '@/features/feed/components/CommentSection';
import {
  useTombstoneDetail,
  type LocalComment
} from '@/features/feed/hooks/useTombstoneDetail';
import dynamic from 'next/dynamic';
import type { Tombstone } from '@/gql/graphql';

// Lazy load AscendModal (모달이므로 초기 로드 불필요)
const AscendModal = dynamic(
  () =>
    import('@/features/ascension/components/AscendModal').then(
      (mod) => mod.AscendModal
    ),
  { ssr: false }
);
import { formatTitle } from '@/lib/utils';

// ============================================
// Types
// ============================================

export interface TombstoneDetailPanelProps {
  tombstoneId: string;
  initialData: {
    tombstone: Tombstone;
    comments: LocalComment[];
  };
  fetching: boolean;
  /** 뒤로가기 (이전 컨텍스트로 - 장소 또는 리스트) */
  onBack: () => void;
  /** 패널 닫기 (선택 해제) */
  onClose: () => void;
  /** Breadcrumb - 장소에서 왔을 때 표시 */
  breadcrumb?: {
    label: string;
    icon?: string;
    onClick: () => void;
  };
}

// ============================================
// Component
// ============================================

export function TombstoneDetailPanel({
  tombstoneId,
  initialData,
  fetching,
  onBack,
  onClose,
  breadcrumb
}: TombstoneDetailPanelProps) {
  const router = useRouter();
  const {
    isLoading,
    tombstone,
    respectCount,
    hasRespected,
    comments,
    isRespecting,
    deletingTombstone,
    handleRespect,
    handleDeleteTombstone,
    handleAscend
  } = useTombstoneDetail(tombstoneId, initialData);

  const [ascendOpen, setAscendOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleAscendSubmit = async (story?: string, imageUrl?: string) => {
    await handleAscend(story, imageUrl);
    setAscendOpen(false);
  };

  const handleDelete = async () => {
    const success = await handleDeleteTombstone();
    if (success) {
      onBack();
    }
  };

  // 로딩 중이거나 데이터 없을 때
  if (fetching || isLoading || !tombstone) {
    return (
      <div className='flex h-full flex-col items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-zinc-600' />
        <p className='mt-2 text-sm text-zinc-500'>Loading...</p>
      </div>
    );
  }

  const canAscend = tombstone.isOwner && !tombstone.isAscended;

  return (
    <div className='flex h-full flex-col'>
      {/* Header */}
      <div className='flex shrink-0 items-center justify-between border-b border-zinc-800 px-4 py-3'>
        {/* Left: Back + Breadcrumb (breadcrumb 있을 때만 Back 표시) */}
        <div className='flex min-w-0 flex-1 items-center gap-1.5 text-sm'>
          {breadcrumb && (
            <>
              <button
                onClick={onBack}
                className='flex shrink-0 items-center gap-1 text-zinc-400 transition-colors hover:text-white'
                title='Back'
              >
                <ArrowLeft className='h-4 w-4' />
              </button>
              <button
                onClick={breadcrumb.onClick}
                className='flex items-center gap-1 text-zinc-400 transition-colors hover:text-white'
              >
                {breadcrumb.icon && <span>{breadcrumb.icon}</span>}
                <span className='max-w-24 truncate'>{breadcrumb.label}</span>
              </button>
              <ChevronRight className='h-3.5 w-3.5 shrink-0 text-zinc-600' />
              <span className='max-w-32 truncate text-zinc-300'>
                {formatTitle(tombstone.title)}
              </span>
            </>
          )}
        </div>

        {/* Right: Owner Actions + Close */}
        <div className='flex shrink-0 items-center gap-2'>
          {/* Owner Actions */}
          {tombstone.isOwner && (
            <>
              {canAscend && (
                <Button
                  variant='ghost'
                  size='sm'
                  className='bg-brand-muted text-brand hover:bg-brand h-8 hover:text-white'
                  onClick={() => setAscendOpen(true)}
                >
                  <Sparkles className='mr-1 h-3.5 w-3.5' />
                  Ascend
                </Button>
              )}
              <Button
                variant='ghost'
                size='sm'
                className='h-8 text-zinc-500 hover:text-white'
                onClick={() => router.push(`/bury/edit/${tombstoneId}`)}
              >
                <Pencil className='h-3.5 w-3.5' />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                className='h-8 text-red-400 hover:bg-red-950 hover:text-red-300'
                onClick={handleDelete}
                disabled={deletingTombstone}
              >
                <Trash2 className='h-3.5 w-3.5' />
              </Button>
            </>
          )}

          {/* Close Button */}
          <button
            onClick={onClose}
            className='flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white'
            title='Close'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
      </div>

      {/* Content (Scrollable) */}
      <div ref={scrollContainerRef} className='flex-1 overflow-y-auto'>
        <article className='p-4'>
          <FeedDetailContent tombstone={tombstone} compact />

          <FeedDetailActions
            tombstone={tombstone}
            localRespects={respectCount}
            hasRespected={hasRespected}
            isRespecting={isRespecting}
            commentCount={tombstone.commentCount ?? 0}
            onRespect={handleRespect}
            compact
          />
        </article>

        <div className='px-4'>
          <CommentSection
            tombstoneId={tombstoneId}
            initialComments={comments}
            totalCount={tombstone.commentCount ?? 0}
            compact
            scrollParentRef={scrollContainerRef}
          />
        </div>

        {/* View Full Page Link */}
        <div className='border-t border-zinc-800 p-4'>
          <Button
            asChild
            variant='outline-dark'
            size='pill-sm'
            className='w-full rounded-lg'
          >
            <Link href={`/grave/${tombstoneId}`}>
              <span>View full page</span>
              <ChevronRight className='h-4 w-4' />
            </Link>
          </Button>
        </div>
      </div>

      {/* Ascend Modal */}
      <AscendModal
        isOpen={ascendOpen}
        onClose={() => setAscendOpen(false)}
        onAscend={handleAscendSubmit}
        tombstoneTitle={tombstone.title}
      />
    </div>
  );
}
