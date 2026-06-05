'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  X,
  PartyPopper,
  Feather,
  ImagePlus,
  Loader2
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { useImageUpload } from '@/lib/useImageUpload';
import { validateImageFile } from '@/constants/upload';
import { Button } from '@/components/ui/button';

interface AscendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAscend: (overcomeStory?: string, imageUrl?: string) => void;
  tombstoneTitle: string;
}

export function AscendModal({
  isOpen,
  onClose,
  onAscend,
  tombstoneTitle
}: AscendModalProps) {
  const router = useRouter();
  const [step, setStep] = useState<
    'confirm' | 'story' | 'ascending' | 'success'
  >('confirm');
  const [overcomeStory, setOvercomeStory] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { upload, isUploading } = useImageUpload({
    type: 'tombstone',
    onSuccess: (url) => setImageUrl(url)
  });

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      // 파일 검증 (타입, 확장자, 크기)
      const validation = validateImageFile(file, 'ascension');
      if (!validation.valid) {
        toast.error(validation.error);
        return;
      }

      // 미리보기 생성
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);

      // 업로드
      await upload(file);
    },
    [upload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.jfif', '.webp', '.gif'] },
    maxFiles: 1,
    disabled: isUploading
  });

  const removeImage = () => {
    setImageUrl(null);
    setImagePreview(null);
  };

  const handleConfirm = () => {
    setStep('story');
  };

  const handleAscend = () => {
    setStep('ascending');
    // Trigger animation, then success
    setTimeout(() => {
      setStep('success');
    }, 2500);
  };

  const handleComplete = () => {
    onAscend(overcomeStory || undefined, imageUrl || undefined);
    router.push('/hall-of-fame');
    handleClose();
  };

  const handleClose = () => {
    setStep('confirm');
    setOvercomeStory('');
    setImageUrl(null);
    setImagePreview(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className='fixed inset-0 z-50 flex items-center justify-center p-4'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className='absolute inset-0 bg-black/80 backdrop-blur-sm'
          onClick={step !== 'ascending' ? handleClose : undefined}
        />

        {/* Modal */}
        <motion.div
          className='relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950'
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
        >
          {/* Close button */}
          {step !== 'ascending' && (
            <button
              onClick={handleClose}
              className='absolute top-4 right-4 z-10 rounded-lg p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white'
            >
              <X className='h-5 w-5' />
            </button>
          )}

          {/* Step: Confirm */}
          {step === 'confirm' && (
            <div className='p-6 text-center'>
              <motion.div
                className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20'
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className='h-8 w-8 text-amber-400' />
              </motion.div>

              <h2 className='mb-2 text-xl font-bold text-white'>
                Ready to Ascend?
              </h2>
              <p className='mb-6 text-zinc-400'>
                You&apos;re about to let go of{' '}
                <span className='font-medium text-white'>
                  &quot;{tombstoneTitle}&quot;
                </span>
              </p>

              <div className='mb-6 rounded-xl bg-zinc-900 p-4'>
                <p className='text-sm text-zinc-300'>
                  Ascending means you&apos;ve let this go and can now laugh
                  about it. Your tombstone will rise to the{' '}
                  <span className='font-medium text-amber-400'>stars</span> as
                  an inspiration to others.
                </p>
              </div>

              <div className='flex gap-3'>
                <Button
                  onClick={handleClose}
                  variant='outline-dark'
                  size='pill-sm'
                  className='flex-1 rounded-xl'
                >
                  Not yet
                </Button>
                <Button
                  onClick={handleConfirm}
                  variant='primary'
                  size='pill-sm'
                  className='flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg hover:shadow-amber-500/25'
                >
                  Yes, I&apos;m ready
                </Button>
              </div>
            </div>
          )}

          {/* Step: Story */}
          {step === 'story' && (
            <div className='p-6'>
              <div className='mb-4 flex items-center gap-3'>
                <div className='bg-brand-muted flex h-10 w-10 items-center justify-center rounded-full'>
                  <Feather className='text-brand h-5 w-5' />
                </div>
                <div>
                  <h2 className='font-bold text-white'>Share Your Story</h2>
                  <p className='text-sm text-zinc-500'>
                    Optional but inspiring
                  </p>
                </div>
              </div>

              <p className='mb-4 text-sm text-zinc-400'>
                How did you overcome this? Your story might help others going
                through the same thing.
              </p>

              <textarea
                value={overcomeStory}
                onChange={(e) => setOvercomeStory(e.target.value)}
                placeholder='Looking back, I can finally laugh about it... I learned that letting go was the best thing I could do because...'
                className='mb-2 h-28 w-full resize-none rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-white placeholder-zinc-600 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 focus:outline-none'
                maxLength={500}
              />

              <div className='mb-4 text-right text-xs text-zinc-500'>
                {overcomeStory.length}/500
              </div>

              {/* Image Upload */}
              <div className='mb-4'>
                <p className='mb-2 text-xs text-zinc-500'>
                  Add a photo (optional)
                </p>
                {imagePreview ? (
                  <div className='relative'>
                    <img
                      src={imagePreview}
                      alt='Preview'
                      className='h-32 w-full rounded-xl object-cover'
                    />
                    {isUploading && (
                      <div className='absolute inset-0 flex items-center justify-center rounded-xl bg-black/50'>
                        <Loader2 className='h-6 w-6 animate-spin text-white' />
                      </div>
                    )}
                    <button
                      onClick={removeImage}
                      className='absolute -top-2 -right-2 rounded-full bg-zinc-800 p-1 text-zinc-400 hover:text-white'
                    >
                      <X className='h-4 w-4' />
                    </button>
                  </div>
                ) : (
                  <div
                    {...getRootProps()}
                    className={`flex h-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
                      isDragActive
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-zinc-700 hover:border-zinc-600'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className='flex flex-col items-center gap-1 text-zinc-500'>
                      <ImagePlus className='h-6 w-6' />
                      <span className='text-xs'>Drop image or click</span>
                    </div>
                  </div>
                )}
              </div>

              <div className='flex gap-3'>
                <Button
                  onClick={() => setStep('confirm')}
                  variant='outline-dark'
                  size='pill-sm'
                  className='flex-1 rounded-xl'
                >
                  Back
                </Button>
                <Button
                  onClick={handleAscend}
                  variant='primary'
                  size='pill-sm'
                  className='flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg hover:shadow-amber-500/25'
                >
                  {overcomeStory ? 'Ascend with Story' : 'Skip & Ascend'}
                </Button>
              </div>
            </div>
          )}

          {/* Step: Ascending Animation */}
          {step === 'ascending' && (
            <div className='relative flex h-80 flex-col items-center justify-center overflow-hidden p-6'>
              {/* Background glow */}
              <motion.div
                className='absolute inset-0 bg-gradient-to-t from-amber-500/20 via-transparent to-transparent'
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />

              {/* Floating particles */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className='absolute h-2 w-2 rounded-full bg-amber-400'
                  initial={{
                    x: Math.random() * 300 - 150,
                    y: 150,
                    opacity: 0,
                    scale: 0
                  }}
                  animate={{
                    y: -200,
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5]
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.1,
                    ease: 'easeOut'
                  }}
                />
              ))}

              {/* Tombstone rising */}
              <motion.div
                className='relative z-10'
                initial={{ y: 0, scale: 1 }}
                animate={{ y: -100, scale: 0.8, opacity: 0 }}
                transition={{ duration: 2, ease: 'easeInOut' }}
              >
                <motion.div
                  className='flex h-24 w-20 items-center justify-center rounded-t-full bg-gradient-to-b from-amber-400 to-amber-600'
                  animate={{
                    boxShadow: [
                      '0 0 20px rgba(251, 191, 36, 0.3)',
                      '0 0 60px rgba(251, 191, 36, 0.6)',
                      '0 0 20px rgba(251, 191, 36, 0.3)'
                    ]
                  }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  <Sparkles className='h-8 w-8 text-white' />
                </motion.div>
              </motion.div>

              <motion.p
                className='absolute bottom-8 text-lg font-medium text-amber-400'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                Ascending to glory...
              </motion.p>
            </div>
          )}

          {/* Step: Success */}
          {step === 'success' && (
            <div className='p-6 text-center'>
              <motion.div
                className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500'
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                <PartyPopper className='h-10 w-10 text-white' />
              </motion.div>

              <motion.h2
                className='mb-2 text-2xl font-bold text-white'
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                Congratulations!
              </motion.h2>

              <motion.p
                className='mb-6 text-zinc-400'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <span className='font-medium text-white'>
                  &quot;{tombstoneTitle}&quot;
                </span>{' '}
                has risen to the stars!
              </motion.p>

              <motion.div
                className='mb-6 rounded-xl bg-amber-500/10 p-4'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <p className='text-sm text-amber-300'>
                  You&apos;ve let go and moved on. Your story will inspire
                  others who are still carrying their burdens.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <Button
                  onClick={handleComplete}
                  variant='primary'
                  size='pill-sm'
                  className='w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-lg hover:shadow-amber-500/25'
                >
                  View in Hall of Fame
                </Button>
              </motion.div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
