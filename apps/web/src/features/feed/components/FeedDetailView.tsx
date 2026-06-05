'use client';

import { FeedDetailContent } from './FeedDetailContent';
import { FeedDetailActions } from './FeedDetailActions';
import { CommentSection } from './CommentSection';
import { SimilarBurials } from './SimilarBurials';
import { RelatedGraves } from './RelatedGraves';
import { FeedDetailSkeleton } from './FeedDetailSkeleton';
import {
  useTombstoneDetail,
  type TombstoneDetailData
} from '../hooks/useTombstoneDetail';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface FeedDetailViewProps {
  tombstoneId: string;
  /** SSR 초기 데이터 (로딩 중 폴백 + SEO용) */
  initialData?: TombstoneDetailData;
}

export function FeedDetailView({
  tombstoneId,
  initialData
}: FeedDetailViewProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)'); // lg breakpoint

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

  // 인증 페이지는 hydration 없이 클라이언트에서 fetch
  // 로딩 중일 때 스켈레톤 표시
  if (isLoading || !tombstone) {
    return <FeedDetailSkeleton />;
  }

  return (
    <div className='min-h-screen overflow-x-hidden'>
      <div>
        <div className='mx-auto flex max-w-6xl gap-6 px-3 py-4 sm:px-4 sm:py-6'>
          {/* Main Content */}
          <div className='min-w-0 flex-1'>
            <article className='p-0 sm:p-6'>
              <FeedDetailContent
                tombstone={tombstone}
                isOwner={tombstone.isOwner}
                deletingTombstone={deletingTombstone}
                onDeleteTombstone={handleDeleteTombstone}
                onAscend={handleAscend}
              />

              <FeedDetailActions
                tombstone={tombstone}
                localRespects={respectCount}
                hasRespected={hasRespected}
                isRespecting={isRespecting}
                commentCount={tombstone.commentCount ?? 0}
                onRespect={handleRespect}
              />
            </article>

            <CommentSection
              tombstoneId={tombstoneId}
              initialComments={comments}
              totalCount={tombstone.commentCount ?? 0}
            />
          </div>

          {/* Sidebar - Desktop only (lg 이상에서만 렌더링) */}
          {isDesktop && (
            <div className='w-80 shrink-0'>
              <SimilarBurials tombstoneId={tombstoneId} />
              <RelatedGraves tombstoneId={tombstoneId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
