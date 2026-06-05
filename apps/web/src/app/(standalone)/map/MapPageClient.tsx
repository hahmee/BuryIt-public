'use client';

import dynamic from 'next/dynamic';
import type { MarkerData } from '@/features/map/components';
import type { Tombstone } from '@/gql/graphql';

// Mapbox lazy 로드 - TBT 개선
const MapView = dynamic(
  () => import('@/features/map/components').then((mod) => mod.MapView),
  {
    ssr: false,
    loading: () => (
      <div className='flex h-screen w-full items-center justify-center bg-[#0a0a0a]'>
        <div className='flex flex-col items-center gap-4'>
          <div className='h-12 w-12 animate-spin rounded-full border-4 border-zinc-700 border-t-violet-500' />
          <p className='text-sm text-zinc-500'>Loading map...</p>
        </div>
      </div>
    )
  }
);

interface MapPageClientProps {
  initialLat: number;
  initialLng: number;
  initialZoom: number;
  initialHashtag: string | null;
  initialCategory: string | null;
  focusTombstoneId: string | null;
  initialMarkers: MarkerData[];
  initialTrendingHashtags: Array<{ tag: string; count: number }>;
  initialTombstones: Tombstone[];
  initialTotalCount: number;
}

export function MapPageClient({
  initialLat,
  initialLng,
  initialZoom,
  initialHashtag,
  initialCategory,
  focusTombstoneId,
  initialMarkers,
  initialTrendingHashtags,
  initialTombstones,
  initialTotalCount
}: MapPageClientProps) {
  return (
    <MapView
      initialLat={initialLat}
      initialLng={initialLng}
      initialZoom={initialZoom}
      initialHashtag={initialHashtag}
      initialCategory={initialCategory}
      focusTombstoneId={focusTombstoneId}
      initialMarkers={initialMarkers}
      initialTrendingHashtags={initialTrendingHashtags}
      initialTombstones={initialTombstones}
      initialTotalCount={initialTotalCount}
    />
  );
}
