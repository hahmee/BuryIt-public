'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject
} from 'react';
import { useRouter } from 'next/navigation';
import { Send, Trash2, Loader2, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import {
  useVirtualizer,
  useWindowVirtualizer,
  type Virtualizer
} from '@tanstack/react-virtual';
import { useAuth } from '@/lib/AuthContext';
import { ProfileBoundary } from '@/lib/observability/ProfileBoundary';
import { Chip } from '@/components/ui/chip';
import { AnonymousIcon } from '@/components/ui/anonymous-icon';
import { useComments, type Comment } from '../hooks/useComments';

interface CommentSectionProps {
  tombstoneId: string;
  initialComments: Comment[];
  totalCount: number;
  /** Compact mode for sidebar/narrow containers */
  compact?: boolean;
  /**
   * Scroll container ref. If omitted, falls back to window scroll.
   * TombstoneDetailPanel passes its `flex-1 overflow-y-auto` ref;
   * FeedDetailView (page-level scroll) omits this.
   */
  scrollParentRef?: RefObject<HTMLElement | null>;
}

const ESTIMATE_COMMENT_HEIGHT = 96;

export function CommentSection({
  tombstoneId,
  initialComments,
  totalCount,
  compact = false,
  scrollParentRef
}: CommentSectionProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [newComment, setNewComment] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const listOffsetRef = useRef(0);

  const {
    comments,
    hasMore,
    loadingMore,
    submitting,
    loadMore,
    submit,
    remove
  } = useComments({ tombstoneId, initial: initialComments, totalCount });

  useEffect(() => {
    setNewComment('');
  }, [tombstoneId]);

  const handleAuthRequired = useCallback(() => {
    if (!user) {
      router.push('/sign-in');
      return true;
    }
    return false;
  }, [user, router]);

  useLayoutEffect(() => {
    if (scrollParentRef?.current && listRef.current) {
      const parentTop = scrollParentRef.current.getBoundingClientRect().top;
      const listTop = listRef.current.getBoundingClientRect().top;
      listOffsetRef.current =
        listTop - parentTop + scrollParentRef.current.scrollTop;
    } else {
      listOffsetRef.current = listRef.current?.offsetTop ?? 0;
    }
  }, [scrollParentRef, comments.length]);

  const windowVirtualizer = useWindowVirtualizer({
    count: comments.length,
    estimateSize: () => ESTIMATE_COMMENT_HEIGHT,
    overscan: 6,
    scrollMargin: listOffsetRef.current,
    enabled: !scrollParentRef
  });

  const containerVirtualizer = useVirtualizer({
    count: comments.length,
    getScrollElement: () => scrollParentRef?.current ?? null,
    estimateSize: () => ESTIMATE_COMMENT_HEIGHT,
    overscan: 6,
    scrollMargin: listOffsetRef.current,
    enabled: !!scrollParentRef
  });

  const virtualizer: Virtualizer<Window | HTMLElement, Element> =
    scrollParentRef
      ? (containerVirtualizer as unknown as Virtualizer<
          Window | HTMLElement,
          Element
        >)
      : (windowVirtualizer as unknown as Virtualizer<
          Window | HTMLElement,
          Element
        >);

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  // Sentinel for infinite scroll (replaces previous IntersectionObserver).
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1, root: scrollParentRef?.current ?? null }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, hasMore, scrollParentRef]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const message = newComment.trim();
    if (!message || submitting) return;

    setNewComment('');
    const result = await submit(message);
    if (!result.ok) {
      toast.error('Failed to post comment. Please try again.');
    }
  };

  const handleDelete = async (commentId: string) => {
    const result = await remove(commentId);
    if (!result.ok) {
      toast.error('Failed to delete comment. Please try again.');
    }
  };

  const renderComment = useMemo(
    () => (comment: Comment, isFirstBatch: boolean) => (
      <motion.div
        initial={isFirstBatch ? { opacity: 0, y: -10 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`group flex ${compact ? 'gap-2' : 'gap-3'}`}
      >
        <AnonymousIcon
          icon={comment.icon}
          size={compact ? 'xs' : 'md'}
          isAuthor={comment.isAuthor}
        />

        <div
          className={`flex-1 rounded-2xl bg-white/5 ${compact ? 'p-2' : 'p-3'}`}
        >
          <div className='flex items-center justify-between'>
            <div
              className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2'}`}
            >
              <span
                className={`font-medium ${
                  comment.isAuthor ? 'text-violet-400' : 'text-white/80'
                } text-sm`}
              >
                {comment.nickname}
              </span>
              {comment.isAuthor && (
                <Chip variant='author' size='2xs'>
                  OP
                </Chip>
              )}
              {comment.isOwner && (
                <Chip variant='subtle' size='2xs'>
                  YOU
                </Chip>
              )}
              <span className='text-xs text-white/30'>
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true
                })}
              </span>
            </div>
            {comment.isOwner && (
              <button
                onClick={() => handleDelete(comment.id)}
                className='text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-400'
              >
                <Trash2 className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
              </button>
            )}
          </div>
          <p
            className={`leading-relaxed break-words text-white/60 ${
              compact ? 'mt-1 text-sm' : 'mt-1.5 text-sm'
            }`}
          >
            {comment.message}
          </p>
        </div>
      </motion.div>
    ),
    // handleDelete is recreated each render; renderComment intentionally captures
    // it via closure — we depend only on `compact` for layout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [compact]
  );

  return (
    <ProfileBoundary id='CommentSection'>
      <section className={compact ? 'mt-4' : 'mt-5 sm:mt-8'}>
        <div
          className={`flex items-center gap-2 ${compact ? 'mb-3' : 'mb-4 sm:mb-6'}`}
        >
          <MessageCircle
            className={`text-white/40 ${compact ? 'h-4 w-4' : 'h-5 w-5'}`}
          />
          <h2
            className={`font-semibold text-white ${compact ? 'text-base' : 'text-lg'}`}
          >
            Memorial Messages
          </h2>
          <span className='rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/50'>
            {totalCount}
          </span>
        </div>

        <form onSubmit={handleSubmit} className={compact ? 'mb-3' : 'mb-6'}>
          <div className={`flex ${compact ? 'gap-2' : 'gap-3'}`}>
            <AnonymousIcon size={compact ? 'sm' : 'md'} />
            <div className='flex flex-1 gap-2'>
              <Input
                type='text'
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onFocus={() => handleAuthRequired()}
                placeholder={
                  user
                    ? compact
                      ? 'Leave a message...'
                      : 'Leave a message for the departed...'
                    : 'Sign in to leave a message...'
                }
                disabled={submitting}
                className={`flex-1 rounded-full border-white/10 bg-white/5 text-white placeholder-white/30 focus:border-white/20 focus:bg-white/10 ${
                  compact ? 'px-3 py-2 text-sm' : 'px-4 py-2 text-sm'
                }`}
              />
              <button
                type='submit'
                disabled={!user || !newComment.trim() || submitting}
                className={`flex items-center justify-center rounded-full bg-white/10 text-white/70 transition-all hover:bg-white/20 hover:text-white active:scale-95 disabled:opacity-50 ${
                  compact ? 'h-8 w-8' : 'h-11 w-11 sm:h-10 sm:w-10'
                }`}
              >
                {submitting ? (
                  <Loader2
                    className={`animate-spin ${compact ? 'h-3 w-3' : 'h-4 w-4'}`}
                  />
                ) : (
                  <Send className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
                )}
              </button>
            </div>
          </div>
        </form>

        {comments.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center text-white/30 ${
              compact ? 'py-8' : 'py-12'
            }`}
          >
            <MessageCircle
              className={`opacity-50 ${compact ? 'mb-2 h-8 w-8' : 'mb-3 h-12 w-12'}`}
            />
            <p className={compact ? 'text-xs' : 'text-sm'}>No messages yet.</p>
            <p className='text-xs'>Be the first to pay respects.</p>
          </div>
        ) : (
          <div
            ref={listRef}
            className={compact ? 'pb-4' : 'pb-6'}
            style={{
              position: 'relative',
              height: `${totalSize}px`,
              width: '100%'
            }}
          >
            {virtualItems.map((virtualItem) => {
              const comment = comments[virtualItem.index];
              if (!comment) return null;
              const isFirstBatch = virtualItem.index < 3;
              return (
                <div
                  key={comment.id}
                  data-index={virtualItem.index}
                  ref={virtualizer.measureElement}
                  className={compact ? 'pb-2' : 'pb-3'}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${
                      virtualItem.start - virtualizer.options.scrollMargin
                    }px)`
                  }}
                >
                  {renderComment(comment, isFirstBatch)}
                </div>
              );
            })}
          </div>
        )}

        {hasMore && (
          <div ref={loadMoreRef} className='flex justify-center py-4'>
            {loadingMore && (
              <Loader2 className='h-5 w-5 animate-spin text-white/40' />
            )}
          </div>
        )}
      </section>
    </ProfileBoundary>
  );
}
