'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Sparkles,
  MoreHorizontal,
  Pencil,
  Trash2,
  Skull
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Tombstone } from '@/gql/graphql';
import { formatTitle } from '@/lib/utils';
import { Chip } from '@/components/ui/chip';
import { AnonymousIcon } from '@/components/ui/anonymous-icon';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import dynamic from 'next/dynamic';

// Lazy load AscendModal (모달이므로 초기 로드 불필요)
const AscendModal = dynamic(
  () =>
    import('@/features/ascension/components/AscendModal').then(
      (mod) => mod.AscendModal
    ),
  { ssr: false }
);

interface FeedDetailContentProps {
  tombstone: Tombstone;
  /** Compact mode for sidebar/narrow containers */
  compact?: boolean;
  /** Owner actions - only shown when isOwner is true */
  isOwner?: boolean;
  deletingTombstone?: boolean;
  onDeleteTombstone?: () => Promise<boolean>;
  onAscend?: (story?: string, imageUrl?: string) => Promise<void>;
}

export function FeedDetailContent({
  tombstone,
  compact = false,
  isOwner = false,
  deletingTombstone = false,
  onDeleteTombstone,
  onAscend
}: FeedDetailContentProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ascendOpen, setAscendOpen] = useState(false);

  const timeAgo = formatDistanceToNow(new Date(tombstone.createdAt), {
    addSuffix: true
  });

  const canAscend = isOwner && !tombstone.isAscended;

  const handleAscend = async (story?: string, imageUrl?: string) => {
    if (onAscend) {
      await onAscend(story, imageUrl);
    }
    setAscendOpen(false);
  };

  const handleDelete = async () => {
    if (onDeleteTombstone) {
      const success = await onDeleteTombstone();
      if (success) {
        router.push('/');
      }
    }
  };

  return (
    <>
      {/* Header */}
      <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
        <AnonymousIcon
          icon={tombstone.icon}
          size={compact ? 'sm' : 'lg'}
          isAscended={tombstone.isAscended}
        />

        <div className='min-w-0 flex-1'>
          <div className='flex items-center gap-2'>
            <span
              className={`truncate font-medium text-white/90 ${compact ? 'text-sm' : ''}`}
            >
              {tombstone.anonymousName}
            </span>
            {tombstone.isAscended && (
              <span className='flex shrink-0 items-center gap-1 text-amber-400'>
                <Sparkles className='h-3 w-3' />
                <span className='text-xs'>Ascended</span>
              </span>
            )}
          </div>
          <div
            className={`flex items-center gap-2 text-white/40 ${compact ? 'text-xs' : 'text-sm'}`}
          >
            <span>{timeAgo}</span>
            {tombstone.location && (
              <>
                <span>·</span>
                <Link
                  href={
                    tombstone.location.lat && tombstone.location.lng
                      ? `/map?lat=${tombstone.location.lat}&lng=${tombstone.location.lng}&zoom=12`
                      : '/map'
                  }
                  className='hover:text-brand flex items-center gap-1 transition-colors'
                >
                  <MapPin className='h-3 w-3' />
                  {tombstone.location.name}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Owner Actions Dropdown */}
        {isOwner && !compact && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='ghost'
                size='icon'
                className='h-8 w-8 shrink-0 text-white/50 hover:text-white'
              >
                <MoreHorizontal className='h-5 w-5' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              {canAscend && (
                <>
                  <DropdownMenuItem
                    onClick={() => setAscendOpen(true)}
                    className='text-brand'
                  >
                    <Sparkles className='mr-2 h-4 w-4' />
                    Ascend
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                onClick={() => router.push(`/bury/edit/${tombstone.id}`)}
              >
                <Pencil className='mr-2 h-4 w-4' />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setDeleteDialogOpen(true)}
                className='text-red-400 focus:text-red-400'
              >
                <Trash2 className='mr-2 h-4 w-4' />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className='border-zinc-800 bg-slate-950'>
          <DialogHeader>
            <DialogTitle className='text-white'>Delete Tombstone?</DialogTitle>
            <DialogDescription className='text-zinc-400'>
              This action cannot be undone. Your tombstone will be permanently
              removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant='outline-dark'
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant='destructive'
              onClick={handleDelete}
              disabled={deletingTombstone}
            >
              {deletingTombstone ? 'Deleting...' : 'Delete Forever'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ascend Modal */}
      <AscendModal
        isOpen={ascendOpen}
        onClose={() => setAscendOpen(false)}
        onAscend={handleAscend}
        tombstoneTitle={tombstone.title}
      />

      {/* Title */}
      <h1
        className={`line-clamp-2 font-bold break-words text-white ${compact ? 'mt-3 text-lg' : 'mt-3 text-xl sm:mt-4 sm:text-2xl'}`}
      >
        {formatTitle(tombstone.title)}
      </h1>

      {/* Death date */}
      <p
        className={`text-white/40 ${compact ? 'mt-0.5 text-xs' : 'mt-1 text-sm'}`}
      >
        <Skull className='mr-1 inline h-3.5 w-3.5' />
        {new Date(tombstone.deathDate).toLocaleDateString('en-US', {
          weekday: compact ? undefined : 'long',
          year: 'numeric',
          month: compact ? 'short' : 'long',
          day: 'numeric'
        })}
      </p>

      {/* Story */}
      <div
        className={`overflow-hidden rounded-xl bg-white/5 ${compact ? 'mt-3 p-3' : 'mt-3 p-3 sm:mt-4 sm:p-4'}`}
      >
        <p
          className={`break-words whitespace-pre-wrap text-white/70 ${compact ? 'text-sm leading-relaxed' : 'leading-relaxed'}`}
        >
          {tombstone.story}
        </p>
      </div>

      {/* Image */}
      {tombstone.imageUrl && (
        <div
          className={`relative overflow-hidden rounded-xl ${compact ? 'mt-3 h-64' : 'mt-3 h-80 sm:mt-4 sm:h-[512px]'}`}
        >
          <Image
            src={tombstone.imageUrl}
            alt={tombstone.title}
            fill
            className='object-contain'
            sizes='(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 800px'
          />
        </div>
      )}

      {/* Ascension story & image */}
      {tombstone.isAscended &&
        (tombstone.ascensionStory || tombstone.ascensionImageUrl) && (
          <div
            className={`rounded-lg border border-amber-500/30 bg-amber-500/10 ${compact ? 'mt-3 px-3 py-2' : 'mt-4 px-4 py-3'}`}
          >
            {tombstone.ascensionStory && (
              <p
                className={`break-words text-amber-400/90 ${compact ? 'text-sm' : 'text-base'}`}
              >
                ✨ "{tombstone.ascensionStory}"
              </p>
            )}
            {tombstone.ascensionImageUrl && (
              <div
                className={`relative h-64 overflow-hidden rounded-lg sm:h-80 ${tombstone.ascensionStory ? 'mt-2' : ''}`}
              >
                <Image
                  src={tombstone.ascensionImageUrl}
                  alt='Ascension'
                  fill
                  className='object-contain'
                  sizes='(max-width: 640px) 100vw, 600px'
                />
              </div>
            )}
          </div>
        )}

      {/* Tags */}
      {tombstone.hashtags.length > 0 && (
        <div
          className={`flex flex-wrap gap-1.5 ${compact ? 'mt-3' : 'mt-4 gap-2'}`}
        >
          {tombstone.hashtags.map((tag, index) => (
            <Chip
              key={`${tag}-${index}`}
              asChild
              variant='muted'
              size={compact ? 'sm' : 'default'}
            >
              <Link href={`/?tag=${tag}`}>#{tag}</Link>
            </Chip>
          ))}
        </div>
      )}
    </>
  );
}
