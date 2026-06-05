'use client';

import { useState, memo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
// Note: 카드 자체 애니메이션 제거 - LCP 개선 (opacity:0 → JS 로드 후 보임 문제)
import {
  Flower2,
  MessageCircle,
  Share2,
  MapPin,
  Sparkles,
  Skull
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useMutation } from 'urql';
import { toast } from 'sonner';
import { TOGGLE_RESPECT_MUTATION } from '@/features/tombstone/api/mutations';
import type {
  BaseTombstoneCardProps,
  NavigableTombstoneCardProps
} from '@/features/tombstone/types';
import { useAuth } from '@/lib/AuthContext';
import { getCategoryByEnum } from '@/constants/categories';
import { CategoryIcon } from '@/components/ui/category-icon';
import { AnonymousIcon } from '@/components/ui/anonymous-icon';
import type { TombstoneCategory } from '@/gql/graphql';
import { formatTitle } from '@/lib/utils';

/** Get category display info (handles legacy enum values) */
function getCategoryDisplay(category: TombstoneCategory | null | undefined) {
  if (!category) return null;
  const cat = getCategoryByEnum(category);
  if (!cat) return null;
  return {
    icon: cat.icon,
    label: cat.label,
    color: cat.color
  };
}

interface FeedCardProps
  extends BaseTombstoneCardProps,
    NavigableTombstoneCardProps {}

export const FeedCard = memo(function FeedCard({
  tombstone,
  onClick,
  basePath = '/grave',
  priority = false
}: FeedCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isRespecting, setIsRespecting] = useState(false);

  const [, toggleRespect] = useMutation(TOGGLE_RESPECT_MUTATION);

  const timeAgo = formatDistanceToNow(new Date(tombstone.createdAt), {
    addSuffix: true
  });

  // graphcache가 낙관적 업데이트 처리 → tombstone prop이 자동 업데이트됨
  const handleRespect = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      router.push('/sign-in');
      return;
    }
    setIsRespecting(true);
    const result = await toggleRespect({ tombstoneId: tombstone.id });
    if (result.error) {
      toast.error('Failed to pay respects. Please try again.');
    }
    setTimeout(() => setIsRespecting(false), 1000);
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      router.push(`${basePath}/${tombstone.id}`);
    }
  };

  return (
    <article
      className='group cursor-pointer border-b border-zinc-800/50 p-4 transition-colors hover:bg-zinc-800/20'
      onClick={handleClick}
    >
      <div className='flex gap-3'>
        {/* Left: User avatar - hidden on mobile */}
        <div className='hidden flex-shrink-0 pt-1 md:block'>
          <AnonymousIcon
            icon={tombstone.icon}
            size='md'
            isAscended={tombstone.isAscended}
          />
        </div>

        {/* Right: Content */}
        <div className='min-w-0 flex-1'>
          {/* Header */}
          <div className='flex flex-wrap items-center gap-x-2 gap-y-1 text-sm'>
            <span className='font-medium text-zinc-300'>
              {tombstone.anonymousName}
            </span>
            <span className='text-zinc-600'>·</span>
            <span className='text-zinc-500'>{timeAgo}</span>
            {tombstone.category &&
              (() => {
                const config = getCategoryDisplay(tombstone.category);
                if (!config) return null;
                return (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${config.color}`}
                  >
                    <CategoryIcon name={config.icon} size={14} />
                    <span>{config.label}</span>
                  </span>
                );
              })()}
            {tombstone.isAscended && (
              <>
                <span className='text-zinc-600'>·</span>
                <span className='flex items-center gap-1 text-amber-400'>
                  <Sparkles className='h-3.5 w-3.5' />
                  <span className='text-sm'>Ascended</span>
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h3 className='group-hover:text-brand-secondary mt-1 line-clamp-2 text-base font-semibold break-words text-white'>
            {formatTitle(tombstone.title)}
          </h3>

          {/* Death date - subtle */}
          <p className='mt-0.5 text-sm text-zinc-600'>
            <Skull className='mr-1 inline h-3.5 w-3.5' />
            {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
            {tombstone.location && (
              <>
                <span className='mx-1.5'>·</span>
                <MapPin className='inline h-3.5 w-3.5' />{' '}
                {tombstone.location.name || tombstone.location.country}
              </>
            )}
          </p>

          {/* Story - 2 lines max */}
          <p className='mt-2 line-clamp-2 text-base leading-relaxed break-words text-zinc-400'>
            {tombstone.story}
          </p>

          {/* Image */}
          {tombstone.imageUrl && (
            <div className='relative mt-3 h-64 overflow-hidden rounded-xl border border-zinc-800 sm:h-80'>
              <Image
                src={tombstone.imageUrl}
                alt={tombstone.title}
                fill
                priority={priority}
                className='object-cover'
                sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px'
              />
            </div>
          )}

          {/* Ascension story & image */}
          {tombstone.isAscended &&
            (tombstone.ascensionStory || tombstone.ascensionImageUrl) && (
              <div className='mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2'>
                {tombstone.ascensionStory && (
                  <p className='line-clamp-2 text-base break-words text-amber-400/90'>
                    ✨ {tombstone.ascensionStory}
                  </p>
                )}
                {tombstone.ascensionImageUrl && (
                  <div
                    className={`relative h-40 overflow-hidden rounded-lg ${tombstone.ascensionStory ? 'mt-2' : ''}`}
                  >
                    <Image
                      src={tombstone.ascensionImageUrl}
                      alt='Ascension'
                      fill
                      className='object-cover'
                      sizes='(max-width: 640px) 100vw, 400px'
                    />
                  </div>
                )}
              </div>
            )}

          {/* Tags */}
          {tombstone.hashtags.length > 0 && (
            <div className='mt-2 flex flex-wrap gap-1.5'>
              {tombstone.hashtags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className='text-brand-secondary/80 hover:text-brand-secondary text-sm'
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className='mt-3 flex items-center gap-5'>
            {/* Pay Respects */}
            <button
              onClick={handleRespect}
              className={`group/btn relative flex items-center gap-1.5 transition-colors ${
                tombstone.hasRespected ? 'text-pink-400' : 'text-zinc-500'
              }`}
            >
              <div className='relative'>
                <Flower2 className='h-[18px] w-[18px]' />
                <AnimatePresence>
                  {isRespecting && (
                    <>
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={i}
                          className='absolute top-1/2 left-1/2'
                          initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                          animate={{
                            opacity: 0,
                            scale: 1,
                            x: (i - 1) * 12,
                            y: -25 - i * 8
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6, delay: i * 0.08 }}
                        >
                          <Flower2 className='h-3.5 w-3.5 text-pink-400' />
                        </motion.div>
                      ))}
                    </>
                  )}
                </AnimatePresence>
              </div>
              <span className='text-base'>{tombstone.respectCount}</span>
            </button>

            {/* Comments */}
            <button className='hover:text-brand-secondary flex items-center gap-1.5 text-zinc-500 transition-colors'>
              <MessageCircle className='h-[18px] w-[18px]' />
              <span className='text-base'>{tombstone.commentCount}</span>
            </button>

            {/* Share */}
            <button className='flex items-center gap-1.5 text-zinc-500 transition-colors hover:text-white'>
              <Share2 className='h-[18px] w-[18px]' />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}, arePropsEqual);

/** 성능 최적화: tombstone의 주요 필드만 비교 */
function arePropsEqual(prev: FeedCardProps, next: FeedCardProps) {
  const p = prev.tombstone;
  const n = next.tombstone;
  return (
    p.id === n.id &&
    p.respectCount === n.respectCount &&
    p.hasRespected === n.hasRespected &&
    p.commentCount === n.commentCount &&
    p.isAscended === n.isAscended &&
    prev.basePath === next.basePath
  );
}
