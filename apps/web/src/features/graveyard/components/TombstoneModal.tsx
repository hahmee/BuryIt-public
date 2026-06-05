'use client';

import { useState } from 'react';
import { Flower2, Share2, Sparkles, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import type { Tombstone } from '../types';

interface TombstoneModalProps {
  tombstone: Tombstone | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TombstoneModal({
  tombstone,
  open,
  onOpenChange
}: TombstoneModalProps) {
  const [respectCount, setRespectCount] = useState(0);
  const [hasRespected, setHasRespected] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<
    { id: string; name: string; message: string; date: string }[]
  >([]);

  // Reset state when tombstone changes
  if (tombstone && respectCount === 0) {
    setRespectCount(tombstone.respectCount);
  }

  if (!tombstone) return null;

  const formattedDate = new Date(tombstone.deathDate).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
  );

  const handleRespect = () => {
    if (!hasRespected) {
      setRespectCount((prev) => prev + 1);
      setHasRespected(true);
    }
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;

    const newComment = {
      id: Date.now().toString(),
      name: 'Anonymous',
      message: commentText,
      date: new Date().toLocaleDateString()
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentText('');
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/tombstone/${tombstone.id}`;
    if (navigator.share) {
      await navigator.share({
        title: `R.I.P. ${tombstone.title}`,
        text: tombstone.story.slice(0, 100) + '...',
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[85vh] max-w-lg overflow-y-auto border-zinc-800 bg-zinc-900'>
        <DialogHeader>
          {/* Ascended Badge */}
          {tombstone.isAscended && (
            <div className='mb-2 flex justify-center'>
              <Badge className='border-amber-500/30 bg-amber-500/20 text-amber-400'>
                <Sparkles className='mr-1 h-3 w-3' />
                Ascended
              </Badge>
            </div>
          )}

          {/* Header */}
          <div className='text-center'>
            <p className='text-sm text-zinc-600'>R.I.P.</p>
            <DialogTitle className='text-xl font-bold break-words text-white sm:text-2xl'>
              {tombstone.title}
            </DialogTitle>
            <p className='text-sm text-zinc-500'>{formattedDate}</p>
          </div>
        </DialogHeader>

        <Separator className='bg-zinc-800' />

        {/* Story */}
        <div className='py-4'>
          <p className='leading-relaxed whitespace-pre-wrap text-zinc-300'>
            {tombstone.story}
          </p>
        </div>

        {/* Ascension Story */}
        {tombstone.isAscended && tombstone.ascensionStory && (
          <div className='mb-4 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3'>
            <div className='mb-1 flex items-center gap-2'>
              <Sparkles className='h-4 w-4 text-amber-400' />
              <span className='text-sm font-medium text-amber-400'>
                How I overcame it
              </span>
            </div>
            <p className='text-sm text-zinc-300'>{tombstone.ascensionStory}</p>
          </div>
        )}

        {/* Hashtags */}
        <div className='mb-4 flex flex-wrap gap-2'>
          {tombstone.hashtags.map((tag) => (
            <Badge
              key={tag}
              variant='secondary'
              className='bg-zinc-800 text-zinc-400'
            >
              #{tag}
            </Badge>
          ))}
        </div>

        <Separator className='bg-zinc-800' />

        {/* Actions */}
        <div className='flex items-center justify-between py-3'>
          <span className='text-sm text-zinc-500'>
            by {tombstone.anonymousName}
          </span>

          <div className='flex items-center gap-2'>
            <Button
              variant={hasRespected ? 'default' : 'outline'}
              size='sm'
              onClick={handleRespect}
              disabled={hasRespected}
              className={
                hasRespected
                  ? 'border-pink-500/30 bg-pink-500/20 text-pink-400'
                  : 'border-zinc-700'
              }
            >
              <Flower2 className='mr-1 h-4 w-4' />
              {respectCount}
            </Button>

            <Button variant='outline-dark' size='sm' onClick={handleShare}>
              <Share2 className='h-4 w-4' />
            </Button>
          </div>
        </div>

        <Separator className='bg-zinc-800' />

        {/* Comments */}
        <div className='py-3'>
          <h4 className='mb-3 font-medium text-white'>
            Memorial Messages ({tombstone.commentCount + comments.length})
          </h4>

          {/* Comment Input */}
          <div className='mb-4 flex gap-2'>
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder='Leave a message...'
              className='min-h-[60px] border-zinc-700 bg-zinc-800 text-sm text-white placeholder:text-zinc-600'
            />
            <Button
              onClick={handleSubmitComment}
              disabled={!commentText.trim()}
              size='icon'
              className='self-end bg-white text-black hover:bg-zinc-200'
            >
              <Send className='h-4 w-4' />
            </Button>
          </div>

          {/* Comments List */}
          <div className='max-h-40 space-y-3 overflow-y-auto'>
            {comments.length === 0 && tombstone.commentCount === 0 ? (
              <p className='py-2 text-center text-sm text-zinc-600'>
                No messages yet. Be the first to pay respects.
              </p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className='rounded-lg border border-zinc-800 bg-zinc-800/50 p-3'
                >
                  <div className='mb-1 flex items-center justify-between'>
                    <span className='text-xs font-medium text-zinc-400'>
                      {comment.name}
                    </span>
                    <span className='text-xs text-zinc-600'>
                      {comment.date}
                    </span>
                  </div>
                  <p className='text-sm text-zinc-300'>{comment.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
