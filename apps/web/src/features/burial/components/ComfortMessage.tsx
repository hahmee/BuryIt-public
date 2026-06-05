'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Users } from 'lucide-react';
import { useComfortMessage } from '../hooks/useComfortMessage';
import { useSaveAiData } from '../hooks/useSaveAiData';
import { useSimilarExperiences } from '../hooks/useSimilarExperiences';

interface ComfortMessageProps {
  tombstoneId: string;
  title: string;
  story: string;
  hashtags: string[];
  /** DB에 저장된 AI 메시지 (있으면 LLM 호출 안 함) */
  savedMessage?: string;
  /** DB에 저장된 유사 카운트 */
  savedSimilarCount?: number;
}

export function ComfortMessage({
  tombstoneId,
  title,
  story,
  hashtags,
  savedMessage,
  savedSimilarCount
}: ComfortMessageProps) {
  // 저장된 데이터가 없을 때만 유사도 조회
  const { similarCount: fetchedSimilarCount, isLoading: isSimilarLoading } =
    useSimilarExperiences({
      tombstoneId,
      enabled: !!tombstoneId && savedSimilarCount === undefined
    });

  // 저장된 값 우선, 없으면 조회값 사용
  const similarCount = savedSimilarCount ?? fetchedSimilarCount;

  // AI 메시지 완료 시 DB에 저장
  const handleComplete = useSaveAiData({ tombstoneId, similarCount });

  // 저장된 메시지가 없을 때만 LLM 호출
  const {
    message: streamedMessage,
    isLoading,
    isStreaming,
    error
  } = useComfortMessage({
    title,
    story,
    hashtags,
    enabled: !savedMessage, // 저장된 메시지 있으면 호출 안 함
    onComplete: handleComplete
  });

  // 저장된 메시지 우선 사용
  const message = savedMessage || streamedMessage;

  return (
    <motion.div
      className='w-full max-w-sm'
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    >
      {/* Similar count - prominent display */}
      <AnimatePresence>
        {(savedSimilarCount !== undefined || !isSimilarLoading) && (
          <motion.div
            className='mb-6 flex flex-col items-center gap-2'
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className='flex items-center gap-2 text-zinc-400'>
              <Users className='h-4 w-4' />
              <span className='text-sm'>You're not alone</span>
            </div>
            {similarCount > 0 ? (
              <p className='text-center text-2xl font-semibold text-zinc-100'>
                <span className='bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent'>
                  {similarCount.toLocaleString()}
                </span>{' '}
                others buried something similar
              </p>
            ) : (
              <p className='text-center text-lg text-zinc-400'>
                You're the first to bury this
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Comfort Message - main content */}
      <div className='rounded-2xl border border-zinc-800/50 bg-gradient-to-b from-zinc-900/80 to-zinc-900/40 px-5 py-5'>
        <AnimatePresence mode='wait'>
          {isLoading && !message && (
            <motion.div
              key='loading'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className='flex flex-col items-center justify-center gap-3 py-4'
            >
              <div className='flex gap-1.5'>
                <span className='h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]' />
                <span className='h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]' />
                <span className='h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]' />
              </div>
              <span className='text-sm text-zinc-500'>
                Finding words of comfort...
              </span>
            </motion.div>
          )}

          {message && (
            <motion.div
              key='message'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='space-y-3'
            >
              <p className='text-base leading-relaxed text-zinc-200'>
                "{message}
                {isStreaming && (
                  <span className='ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-violet-400' />
                )}
                {!isStreaming && '"'}
              </p>
              {!isStreaming && (
                <motion.p
                  className='text-right text-xs text-zinc-500'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  — AI Comfort
                </motion.p>
              )}
            </motion.div>
          )}

          {error && (
            <motion.p
              key='error'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='text-center text-sm text-zinc-500'
            >
              Rest in peace. You've let it go.
            </motion.p>
          )}

          {!isLoading && !message && !error && (
            <motion.p
              key='fallback'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='text-center text-sm text-zinc-400'
            >
              "What's buried is buried. Time to move forward."
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
