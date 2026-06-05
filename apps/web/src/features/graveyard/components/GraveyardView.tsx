'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useMyTombstones } from '../hooks/useMyTombstones';
import { GraveyardHeader } from './GraveyardHeader';
import { GraveyardFilters } from './GraveyardFilters';
import { GraveyardGrid } from './GraveyardGrid';
import { GraveyardModal } from './GraveyardModal';
import {
  GraveyardLoading,
  GraveyardEmpty,
  GraveyardError
} from './GraveyardSkeleton';
import { useAuth } from '@/lib/AuthContext';

// Lazy load AscendModal (모달이므로 초기 로드 불필요)
const AscendModal = dynamic(
  () =>
    import('@/features/ascension/components/AscendModal').then(
      (mod) => mod.AscendModal
    ),
  { ssr: false }
);
import type {
  FilterType,
  GraveyardTombstone,
  MyTombstonesData
} from '../types';

interface GraveyardViewProps {
  initialFilter?: FilterType;
  initialData?: MyTombstonesData | null;
}

export function GraveyardView({
  initialFilter = 'all',
  initialData
}: GraveyardViewProps) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  // State
  const [filter, setFilter] = useState<FilterType>(initialFilter);
  const [selectedTombstone, setSelectedTombstone] =
    useState<GraveyardTombstone | null>(null);
  const [ascendModal, setAscendModal] = useState<{
    isOpen: boolean;
    tombstone: GraveyardTombstone | null;
  }>({ isOpen: false, tombstone: null });

  // 비로그인 시 로그인 페이지로 리다이렉트
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/sign-in?returnTo=/my-graveyard');
    }
  }, [authLoading, user, router]);

  // Data - SSR initialData로 중복 요청 방지
  const {
    tombstones: _tombstones,
    tombstonesByYear,
    years,
    stats,
    fetching,
    error,
    ascend
  } = useMyTombstones({
    filter,
    initialData
  });

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = selectedTombstone ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedTombstone]);

  // Handlers
  const handleAscend = (story?: string, imageUrl?: string) => {
    if (!ascendModal.tombstone) return;
    ascend(ascendModal.tombstone.id, story, imageUrl).then((success) => {
      if (success) {
        setAscendModal({ isOpen: false, tombstone: null });
        setSelectedTombstone(null);
      }
    });
  };

  const handleOpenAscendModal = (tombstone: GraveyardTombstone) => {
    setAscendModal({ isOpen: true, tombstone });
  };

  // Loading state (인증 로딩 또는 데이터 로딩)
  if (authLoading || fetching) {
    return <GraveyardLoading />;
  }

  // 비로그인 상태면 빈 화면 (리다이렉트 중)
  if (!user) {
    return <GraveyardLoading />;
  }

  return (
    <div className='min-h-screen overflow-x-hidden bg-[#0a0a0a]'>
      <GraveyardHeader stats={stats} />
      <GraveyardFilters filter={filter} onFilterChange={setFilter} />

      {/* Grid View */}
      <div className='relative mx-auto max-w-4xl px-4 py-8'>
        {error && <GraveyardError message={error.message} />}

        {!error && years.length === 0 && <GraveyardEmpty />}

        {!error && years.length > 0 && (
          <GraveyardGrid
            tombstonesByYear={tombstonesByYear}
            years={years}
            onSelect={setSelectedTombstone}
          />
        )}
      </div>

      {/* Detail Modal */}
      {selectedTombstone && (
        <GraveyardModal
          tombstone={selectedTombstone}
          onClose={() => setSelectedTombstone(null)}
          onAscend={handleOpenAscendModal}
        />
      )}

      {/* Ascend Modal */}
      {ascendModal.tombstone && (
        <AscendModal
          isOpen={ascendModal.isOpen}
          onClose={() => setAscendModal({ isOpen: false, tombstone: null })}
          onAscend={handleAscend}
          tombstoneTitle={ascendModal.tombstone.title}
        />
      )}
    </div>
  );
}
