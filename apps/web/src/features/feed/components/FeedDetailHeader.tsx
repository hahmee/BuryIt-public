'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

// Lazy load AscendModal (모달이므로 초기 로드 불필요)
const AscendModal = dynamic(
  () =>
    import('@/features/ascension/components/AscendModal').then(
      (mod) => mod.AscendModal
    ),
  { ssr: false }
);

interface FeedDetailHeaderProps {
  tombstoneId: string;
  tombstoneTitle: string;
  isOwner: boolean;
  isAscended: boolean;
  deletingTombstone: boolean;
  onDeleteTombstone: () => Promise<boolean>;
  onAscend: (story?: string, imageUrl?: string) => Promise<void>;
}

export function FeedDetailHeader({
  tombstoneId,
  tombstoneTitle,
  isOwner,
  isAscended,
  deletingTombstone,
  onDeleteTombstone,
  onAscend
}: FeedDetailHeaderProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ascendOpen, setAscendOpen] = useState(false);

  const canAscend = isOwner && !isAscended;

  const handleAscend = async (story?: string, imageUrl?: string) => {
    await onAscend(story, imageUrl);
    setAscendOpen(false);
  };

  const handleDelete = async () => {
    const success = await onDeleteTombstone();
    if (success) {
      router.push('/');
    }
  };

  return (
    <>
      {isOwner && (
        <div className='flex items-center justify-end gap-2 px-4 py-3'>
          {canAscend && (
            <Button
              variant='ghost'
              size='sm'
              className='bg-brand-muted text-brand hover:bg-brand hover:text-white'
              onClick={() => setAscendOpen(true)}
            >
              <Sparkles className='mr-1 h-4 w-4' />
              Ascend
            </Button>
          )}
          <Button
            variant='ghost'
            size='sm'
            className='text-white/50 hover:text-white'
            onClick={() => router.push(`/bury/edit/${tombstoneId}`)}
          >
            <Pencil className='mr-1 h-4 w-4' />
            Edit
          </Button>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant='ghost'
                size='sm'
                className='text-red-400 hover:bg-red-950 hover:text-red-300'
              >
                <Trash2 className='mr-1 h-4 w-4' />
                Delete
              </Button>
            </DialogTrigger>
            <DialogContent className='border-zinc-800 bg-slate-950'>
              <DialogHeader>
                <DialogTitle className='text-white'>
                  Delete Tombstone?
                </DialogTitle>
                <DialogDescription className='text-zinc-400'>
                  This action cannot be undone. Your tombstone will be
                  permanently removed.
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

          <AscendModal
            isOpen={ascendOpen}
            onClose={() => setAscendOpen(false)}
            onAscend={handleAscend}
            tombstoneTitle={tombstoneTitle}
          />
        </div>
      )}
    </>
  );
}
