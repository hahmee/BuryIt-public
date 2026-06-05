'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@urql/next';
import { toPng } from 'html-to-image';
import {
  getBurialStyle,
  BURIAL_STYLES,
  type BurialStyleId
} from '@/features/burial/types/burial-styles';
import { TOMBSTONE_QUERY } from '@/features/burial/api/queries';
import { enumToBurialStyle } from '@/features/burial/utils/converters';
import type { Tombstone, BurialStyle } from '@/gql/graphql';
import type { BurialData } from '../components/share-cards/types';

export type CardStyleType = 'memorial' | 'memorial2' | 'styled';

interface UseBuryCompleteOptions {
  onDebugModeChange?: (isDebug: boolean) => void;
}

export function useBuryComplete(options?: UseBuryCompleteOptions) {
  const params = useParams();
  const router = useRouter();
  const [burialData, setBurialData] = useState<BurialData | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [cardStyle, setCardStyle] = useState<CardStyleType>('styled');
  const [debugStyleIndex, setDebugStyleIndex] = useState<number | null>(null);
  const tombstoneRef = useRef<HTMLDivElement>(null);

  const id = params.id as string;
  const isDebugMode = id === 'debug';

  // API에서 tombstone 데이터 조회
  const [{ data, fetching, error }] = useQuery<{
    tombstone: Tombstone | null;
  }>({
    query: TOMBSTONE_QUERY,
    variables: { id },
    pause: isDebugMode // debug 모드일 때는 API 호출 안 함
  });

  // 소유자가 아니면 피드 상세로 리다이렉트
  useEffect(() => {
    if (
      !fetching &&
      data?.tombstone &&
      !data.tombstone.isOwner &&
      !isDebugMode
    ) {
      router.replace(`/grave/${id}`);
    }
  }, [fetching, data, id, router, isDebugMode]);

  // Debug mode - press 'd' to toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'd' && e.ctrlKey) {
        e.preventDefault();
        setDebugStyleIndex((prev) => {
          const newValue = prev === null ? 0 : null;
          options?.onDebugModeChange?.(newValue !== null);
          return newValue;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options]);

  // API 데이터 → BurialData 변환
  useEffect(() => {
    if (isDebugMode) {
      // Debug mode with mock data
      setBurialData({
        id: 'debug',
        burialStyle: 'tombstone',
        title: '2024 새해 다짐 헬스장 등록의 최후',
        birthDate: '2024-01-01',
        deathDate: '2024-03-15',
        story:
          '1월 1일 새벽 5시, 의욕 넘치게 헬스장 연회원 등록. PT 10회까지 추가했다. 첫 주는 매일 갔다. 2월부터 슬슬 귀찮아짐. "오늘은 쉬어야지" 핑계가 늘어남. 3월엔 헬스장 위치도 기억 안 남. 카드 명세서에만 남은 월 9만9천원. 연회원권은 그렇게 비싼 책갈피가 되었다. 다이어트는 내년에...',
        anonymousName: '익명의 헬스인',
        hashtags: ['헬스', '작심삼일', 'RIP'],
        location: {
          name: '서울시 강남구 테헤란로',
          lat: 37.5665,
          lng: 126.978
        },
        imageUrl: 'https://picsum.photos/400/400'
      });
      setDebugStyleIndex(0);
      return;
    }

    if (data?.tombstone) {
      const t = data.tombstone;
      setBurialData({
        id: t.id,
        burialStyle: enumToBurialStyle[t.burialStyle as BurialStyle],
        title: t.title,
        birthDate: t.birthDate ?? undefined,
        deathDate: t.deathDate,
        story: t.story,
        anonymousName: t.anonymousName,
        hashtags: t.hashtags,
        location: t.location
          ? {
              name: t.location.name,
              lat: t.location.lat ?? 0,
              lng: t.location.lng ?? 0
            }
          : undefined,
        imageUrl: t.imageUrl ?? undefined,
        respectCount: t.respectCount,
        commentCount: t.commentCount,
        // AI 데이터
        aiComfortMessage: t.aiComfortMessage ?? undefined,
        similarCountSnapshot: t.similarCountSnapshot ?? undefined
      });
    }
  }, [id, data, isDebugMode]);

  // Get current burial style
  const currentStyleId: BurialStyleId =
    debugStyleIndex !== null
      ? BURIAL_STYLES[debugStyleIndex].id
      : burialData?.burialStyle || 'tombstone';
  const burialStyle = getBurialStyle(currentStyleId);

  // Handlers
  const handleCopyLink = useCallback(() => {
    const url = `${window.location.origin}/grave/${id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [id]);

  // Share handlers
  const getShareData = useCallback(() => {
    if (!burialData) return null;
    const style = getBurialStyle(burialData.burialStyle || 'tombstone');
    const shareUrl = `${window.location.origin}/grave/${id}`;
    const shortStory =
      burialData.story.length > 80
        ? burialData.story.slice(0, 80) + '...'
        : burialData.story;
    const shareText = `R.I.P. "${burialData.title}"\n\n${shortStory}\n\n#BuryIt`;
    return { style, shareUrl, shareText, shortStory };
  }, [burialData, id]);

  const handleTwitterShare = useCallback(() => {
    const data = getShareData();
    if (!data) return;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(data.shareText)}&url=${encodeURIComponent(data.shareUrl)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [getShareData]);

  const handleFacebookShare = useCallback(() => {
    const data = getShareData();
    if (!data) return;
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(data.shareUrl)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [getShareData]);

  const handleWhatsAppShare = useCallback(() => {
    const data = getShareData();
    if (!data) return;
    const text = `${data.shareText}\n\n${data.shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }, [getShareData]);

  const handleTelegramShare = useCallback(() => {
    const data = getShareData();
    if (!data) return;
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(data.shareUrl)}&text=${encodeURIComponent(data.shareText)}`,
      '_blank'
    );
  }, [getShareData]);

  const handleRedditShare = useCallback(() => {
    const data = getShareData();
    if (!data || !burialData) return;
    const title = `R.I.P. "${burialData.title}" - ${data.shortStory}`;
    window.open(
      `https://www.reddit.com/submit?url=${encodeURIComponent(data.shareUrl)}&title=${encodeURIComponent(title)}`,
      '_blank',
      'width=550,height=420'
    );
  }, [getShareData, burialData]);

  const handleShare = useCallback(async () => {
    const data = getShareData();
    if (!data || !burialData) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data.style.emoji} ${burialData.title}`,
          text: data.shareText,
          url: data.shareUrl
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      handleTwitterShare();
    }
  }, [getShareData, burialData, handleTwitterShare]);

  const handleDownload = useCallback(async () => {
    if (!tombstoneRef.current || downloading) return;

    setDownloading(true);
    try {
      const dataUrl = await toPng(tombstoneRef.current, {
        cacheBust: true,
        pixelRatio: 4.5,
        backgroundColor: '#0a0a0a'
      });

      const link = document.createElement('a');
      link.download = `buryit-${burialData?.title?.slice(0, 20).replace(/\s+/g, '-') || 'tombstone'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to download image:', error);
    } finally {
      setDownloading(false);
    }
  }, [downloading, burialData?.title]);

  const navigateToTombstone = useCallback(() => {
    router.push(`/grave/${id}`);
  }, [router, id]);

  const navigateToBury = useCallback(() => {
    router.push('/bury');
  }, [router]);

  // Debug navigation
  const navigateDebugPrev = useCallback(() => {
    setDebugStyleIndex((prev) =>
      prev === null ? 0 : prev === 0 ? BURIAL_STYLES.length - 1 : prev - 1
    );
  }, []);

  const navigateDebugNext = useCallback(() => {
    setDebugStyleIndex((prev) =>
      prev === null ? 0 : prev === BURIAL_STYLES.length - 1 ? 0 : prev + 1
    );
  }, []);

  const exitDebugMode = useCallback(() => {
    setDebugStyleIndex(null);
    options?.onDebugModeChange?.(false);
  }, [options]);

  // 소유자 여부 (API 응답 기준)
  const isOwner = isDebugMode || data?.tombstone?.isOwner === true;

  return {
    // Data
    id,
    burialData,
    burialStyle,
    currentStyleId,
    isOwner,

    // UI State
    cardStyle,
    setCardStyle,
    copied,
    downloading,
    fetching,
    error,

    // Debug
    debugStyleIndex,
    isDebugMode: debugStyleIndex !== null,
    totalStyles: BURIAL_STYLES.length,

    // Refs
    tombstoneRef,

    // Handlers
    handleCopyLink,
    handleShare,
    handleDownload,
    handleTwitterShare,
    handleFacebookShare,
    handleWhatsAppShare,
    handleTelegramShare,
    handleRedditShare,
    navigateToTombstone,
    navigateToBury,
    navigateDebugPrev,
    navigateDebugNext,
    exitDebugMode
  };
}
