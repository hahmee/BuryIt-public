/**
 * ============================================================
 * ShareSheet - 공유 카드 이미지 생성 및 다운로드
 * ============================================================
 *
 * 📌 핵심 플로우 (4단계):
 *
 *   [1] RipMemeCard 컴포넌트를 화면에 렌더링
 *        ↓
 *   [2] previewRef로 해당 DOM 요소 참조
 *        ↓
 *   [3] toPng(previewRef)로 DOM → PNG 변환
 *        ↓
 *   [4] <a> 태그로 이미지 다운로드
 *
 * 💡 html-to-image (toPng) 작동 원리:
 *   - DOM 요소를 Canvas(도화지)에 그림으로 복사
 *   - Canvas.toDataURL()로 PNG data URL 생성
 *   - 결과: "data:image/png;base64,iVBORw0KGgo..."
 *
 * 💡 Canvas란?
 *   - HTML5의 그림 그리는 도화지 요소
 *   - JavaScript로 도형, 이미지, 텍스트 등을 그릴 수 있음
 *   - html-to-image가 내부적으로 Canvas를 사용해서 DOM을 이미지로 변환
 */
'use client';

import { Button } from '@/components/ui/button';
import { RipMemeCard } from '@/features/burial/components/share-cards/RipMemeCard';
import { formatDate } from '@/features/burial/components/share-cards/types';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { toPng } from 'html-to-image'; // [3] DOM → PNG 변환 라이브러리
import { Check, Download, Link2, Loader2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SocialShareButtons } from './SocialShareButtons';

export interface ShareData {
  id: string;
  title: string;
  deathDate: string;
  story: string;
  respectCount: number;
  anonymousName: string;
  isAscended?: boolean;
  imageUrl?: string;
  hashtags?: string[];
}

interface ShareSheetProps {
  isOpen: boolean;
  onClose: () => void;
  data: ShareData;
  shareUrl?: string;
}

export function ShareSheet({
  isOpen,
  onClose,
  data,
  shareUrl
}: ShareSheetProps) {
  // ============================================================
  // [2] previewRef - 다운로드할 DOM 요소를 참조
  // ============================================================
  // 이 ref가 가리키는 DOM 요소가 이미지로 변환됨
  const previewRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  useEffect(() => {
    setMounted(true);
  }, []);

  const url =
    shareUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/grave/${data.id}`
      : '');

  const formattedDate = formatDate(data.deathDate);

  const shortStory =
    data.story.length > 80 ? data.story.slice(0, 80) + '...' : data.story;
  const shareText = `R.I.P. "${data.title}"\n\n${shortStory}\n\n#BuryIt`;

  // ============================================================
  // [3] generateImage - DOM → PNG 이미지 변환
  // ============================================================
  // toPng(DOM요소) 호출 → Canvas에 그림 → PNG data URL 반환
  const generateImage = useCallback(async (): Promise<string | null> => {
    if (!previewRef.current) return null;

    setIsGenerating(true);
    try {
      const ratio = isDesktop ? 4.5 : 5;

      // toPng: previewRef가 가리키는 DOM을 PNG로 변환
      // 반환값: "data:image/png;base64,iVBORw0KGgo..." 형태의 문자열
      const dataUrl = await toPng(previewRef.current, {
        cacheBust: true, // 캐시 무시 (항상 새로 생성)
        pixelRatio: ratio, // 5배 해상도 → 고화질 (280px × 5 = 1400px)
        backgroundColor: '#0a0a0a' // 투명 대신 검정 배경
      });

      return dataUrl;
    } catch (error) {
      console.error('Failed to generate image:', error);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [isDesktop]);

  // ============================================================
  // [4] handleDownload - 이미지 다운로드
  // ============================================================
  // <a> 태그를 동적으로 만들어서 클릭 → 파일 다운로드
  const handleDownload = useCallback(async () => {
    // [3]에서 생성한 PNG data URL 가져오기
    const dataUrl = await generateImage();
    if (!dataUrl) return;

    // <a> 태그로 다운로드 트리거
    const link = document.createElement('a');
    link.download = `rip-${data.title.slice(0, 20).replace(/\s/g, '-')}.png`; // 파일명
    link.href = dataUrl; // 이미지 데이터 (data:image/png;base64,...)
    link.click(); // 클릭 → 다운로드 시작
  }, [generateImage, data.title]);

  // Copy link
  const handleCopyLink = useCallback(async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [url]);

  // Twitter/X share
  const handleTwitterShare = useCallback(() => {
    const tweetText = `${shareText}`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(url)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [shareText, url]);

  // Facebook share
  const handleFacebookShare = useCallback(() => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [url]);

  // Reddit share
  const handleRedditShare = useCallback(() => {
    const title = `R.I.P. "${data.title}" - ${shortStory}`;
    window.open(
      `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [data.title, shortStory, url]);

  // WhatsApp share
  const handleWhatsAppShare = useCallback(() => {
    const text = `${shareText}\n\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }, [shareText, url]);

  // Telegram share
  const handleTelegramShare = useCallback(() => {
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`,
      '_blank'
    );
  }, [shareText, url]);

  // Native share (mobile)
  const handleNativeShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `R.I.P. "${data.title}"`,
          text: shortStory,
          url: url
        });
      } catch (_err) {
        // User cancelled or error
      }
    }
  }, [data.title, shortStory, url]);

  const shareHandlers = {
    onTwitter: handleTwitterShare,
    onFacebook: handleFacebookShare,
    onWhatsApp: handleWhatsAppShare,
    onTelegram: handleTelegramShare,
    onReddit: handleRedditShare
  };

  const cardData = {
    id: data.id,
    title: data.title,
    deathDate: data.deathDate,
    story: data.story,
    anonymousName: data.anonymousName,
    hashtags: data.hashtags || [],
    imageUrl: data.imageUrl,
    respectCount: data.respectCount
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className='fixed inset-0 z-[60] bg-black/70'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Modal - 모바일: 풀스크린, 데스크톱: 중앙 모달 */}
          <motion.div
            className={
              isDesktop
                ? 'fixed top-1/2 left-1/2 z-[60] max-h-[85vh] w-[420px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900'
                : 'fixed inset-0 z-[60] overflow-y-auto bg-zinc-900'
            }
            initial={
              isDesktop
                ? { opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }
                : { opacity: 0, y: '100%' }
            }
            animate={
              isDesktop
                ? { opacity: 1, scale: 1, x: '-50%', y: '-50%' }
                : { opacity: 1, y: 0 }
            }
            exit={
              isDesktop
                ? { opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }
                : { opacity: 0, y: '100%' }
            }
            transition={{ type: 'tween', duration: 0.25 }}
          >
            {/* Header */}
            <div
              className='sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-3'
              style={{
                paddingTop: isDesktop
                  ? undefined
                  : 'max(12px, env(safe-area-inset-top))'
              }}
            >
              <h2 className='text-lg font-semibold text-white'>Share</h2>
              <button
                onClick={onClose}
                className='flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white md:h-8 md:w-8'
              >
                <X className='h-6 w-6 md:h-5 md:w-5' />
              </button>
            </div>

            {/* Content */}
            <div className='p-4'>
              {/* ============================================================
                  [1] 카드 미리보기 + [2] ref 연결
                  ============================================================
                  - RipMemeCard가 화면에 렌더링됨
                  - previewRef가 이 div를 참조
                  - Save Image 클릭 시 이 div가 PNG로 변환됨
               */}
              <div className='mb-6 flex justify-center'>
                <div
                  ref={previewRef} // ⭐ 이 ref가 핵심! toPng()에 전달됨
                  className='relative w-full max-w-[280px] overflow-hidden rounded-xl'
                  style={{
                    aspectRatio: '9/16' // 인스타 스토리 비율
                  }}
                >
                  <RipMemeCard data={cardData} dateDisplay={formattedDate} />
                </div>
              </div>

              {/* 소셜 버튼 */}
              <div className='mb-4'>
                <SocialShareButtons
                  handlers={shareHandlers}
                  size='md'
                  showLabels
                />
              </div>

              {/* 액션 버튼 - 더 크게 */}
              <div className='flex gap-3'>
                <Button
                  onClick={handleCopyLink}
                  variant='outline-dark'
                  size='lg'
                  className='flex-1 rounded-xl py-4 text-base'
                >
                  {copied ? (
                    <Check className='h-5 w-5' />
                  ) : (
                    <Link2 className='h-5 w-5' />
                  )}
                  {copied ? 'Copied!' : 'Copy Link'}
                </Button>
                <Button
                  onClick={handleDownload}
                  disabled={isGenerating}
                  variant='primary'
                  size='lg'
                  className='bg-brand hover:bg-brand-hover flex-1 rounded-xl py-4 text-base'
                >
                  {isGenerating ? (
                    <Loader2 className='h-5 w-5 animate-spin' />
                  ) : (
                    <Download className='h-5 w-5' />
                  )}
                  Save Image
                </Button>
              </div>

              {/* Native share */}
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <Button
                  onClick={handleNativeShare}
                  variant='outline-dark'
                  size='lg'
                  className='mt-3 w-full rounded-xl py-4 text-base'
                >
                  More Options...
                </Button>
              )}
            </div>

            {/* Safe area */}
            <div style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} />
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
