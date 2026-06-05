'use client';

import { ShareSheet } from '@/components/share/ShareSheet';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useBuryComplete } from '../hooks/useBuryComplete';
import { ComfortMessage } from './ComfortMessage';

export function BuryCompleteView() {
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  const {
    burialData,
    isOwner,
    copied,
    handleCopyLink,
    navigateToTombstone,
    navigateToBury
  } = useBuryComplete();

  // Loading state (소유자 확인 전까지 로딩)
  if (!burialData || !isOwner) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-[#0a0a0a]'>
        <div className='h-8 w-8 animate-spin rounded-full border-2 border-zinc-500 border-t-transparent' />
      </div>
    );
  }

  const shareData = {
    id: burialData.id,
    title: burialData.title,
    deathDate: burialData.deathDate,
    story: burialData.story,
    respectCount: 0,
    anonymousName: burialData.anonymousName,
    hashtags: burialData.hashtags,
    imageUrl: burialData.imageUrl
  };

  return (
    <div className='relative min-h-screen overflow-hidden bg-[#0a0a0a]'>
      <div className='relative z-10 flex min-h-screen flex-col items-center px-4 py-8'>
        {/* Success header */}
        <motion.div
          className='mb-8 text-center'
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <motion.div
            className='mb-3 text-4xl'
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          >
            🪦
          </motion.div>
          <h1 className='text-3xl font-bold text-zinc-100'>Rest in Peace</h1>
          <p className='mt-2 text-sm text-zinc-500'>
            Your burden has been buried
          </p>
        </motion.div>

        {/* AI Comfort Message - Main Focus */}
        <ComfortMessage
          tombstoneId={burialData.id}
          title={burialData.title}
          story={burialData.story}
          hashtags={burialData.hashtags}
          savedMessage={burialData.aiComfortMessage} // DB에 저장된 메시지
          savedSimilarCount={burialData.similarCountSnapshot} // DB에 저장된 유사 수
        />

        {/* Action buttons */}
        <motion.div
          className='mt-10 w-full max-w-sm space-y-4'
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {/* Primary: Share Card */}
          <Button
            variant='primary'
            size='pill'
            onClick={() => setIsShareSheetOpen(true)}
            className='w-full gap-2'
          >
            <Share2 className='h-4 w-4' />
            Share R.I.P. Card
          </Button>

          {/* Secondary: Copy Link */}
          <Button
            variant='outline-dark'
            size='pill-sm'
            onClick={handleCopyLink}
            className='w-full'
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </Button>

          {/* Divider */}
          <div className='flex items-center gap-3 py-4'>
            <div className='h-px flex-1 bg-zinc-800' />
            <span className='text-xs text-zinc-600'>continue</span>
            <div className='h-px flex-1 bg-zinc-800' />
          </div>

          {/* Navigation buttons */}
          <div className='flex gap-3'>
            <Button
              variant='outline-dark'
              size='pill-sm'
              onClick={navigateToTombstone}
              className='flex-1'
            >
              View Post
            </Button>
            <Button
              variant='outline-dark'
              size='pill-sm'
              onClick={navigateToBury}
              className='flex-1'
            >
              Bury Another
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Share Card Sheet */}
      <ShareSheet
        isOpen={isShareSheetOpen}
        onClose={() => setIsShareSheetOpen(false)}
        data={shareData}
      />
    </div>
  );
}
