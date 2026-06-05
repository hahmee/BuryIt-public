import { Metadata } from 'next';
import { getClient } from '@/lib/urql/serverClient';
import { MapPageClient } from './MapPageClient';
import {
  HOT_MARKERS_QUERY,
  TRENDING_HASHTAGS_QUERY,
  TOMBSTONES_QUERY
} from '@/features/feed/api/queries';
import type { MarkerData } from '@/features/map/components';
import type {
  TombstoneCategory,
  Tombstone,
  TombstoneConnection
} from '@/gql/graphql';

export const metadata: Metadata = {
  title: "The World's Graveyard",
  description:
    'Explore buried secrets, failures, and regrets on an interactive world map. Discover stories from every corner of the globe.'
};

// ============================================
// SSR Prefetch 타입
// ============================================

interface TombstoneNode {
  id: string;
  title?: string;
  story?: string;
  anonymousName?: string;
  respectCount: number;
  isAscended: boolean;
  burialStyle?: string;
  category?: TombstoneCategory | null;
  hashtags?: string[];
  createdAt?: string;
  location?: { name?: string; lat: number; lng: number } | null;
}

interface MarkersQueryResult {
  tombstones: {
    edges: Array<{ node: TombstoneNode }>;
  };
}

interface TrendingHashtagsResult {
  trendingHashtags: Array<{ tag: string; count: number }>;
}

interface TombstonesQueryResult {
  tombstones: TombstoneConnection;
}

// Node → MarkerData 변환
function nodeToMarkerData(
  node: TombstoneNode,
  priority: number
): MarkerData | null {
  if (!node.location?.lat || !node.location?.lng) return null;

  return {
    id: node.id,
    lat: node.location.lat,
    lng: node.location.lng,
    title: node.title ?? '',
    category: node.category,
    respectCount: node.respectCount,
    priority,
    story: node.story,
    anonymousName: node.anonymousName,
    hashtags: node.hashtags,
    createdAt: node.createdAt,
    isAscended: node.isAscended
  };
}

// ============================================
// URL 파라미터 타입
// ============================================

type SearchParams = {
  lat?: string;
  lng?: string;
  zoom?: string;
  hashtag?: string;
  category?: string;
  id?: string; // 특정 묘비 포커스
};

type PageProps = {
  searchParams?: Promise<SearchParams>;
};

// ============================================
// 기본값
// ============================================

const DEFAULT_VIEW = {
  latitude: 20,
  longitude: 0,
  zoom: 1.5
};

// ============================================
// 페이지 컴포넌트 (SSR)
// ============================================

export default async function MapPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};

  // URL 파라미터 파싱
  const lat = params.lat ? parseFloat(params.lat) : DEFAULT_VIEW.latitude;
  const lng = params.lng ? parseFloat(params.lng) : DEFAULT_VIEW.longitude;
  const zoom = params.zoom ? parseFloat(params.zoom) : DEFAULT_VIEW.zoom;
  const hashtag = params.hashtag ?? null;
  const category = params.category ?? null;
  const focusId = params.id ?? null;

  // ============================================
  // SSR Prefetch: 마커, 트렌딩 해시태그, 초기 리스트
  // ============================================
  let initialMarkers: MarkerData[] = [];
  let initialTrendingHashtags: Array<{ tag: string; count: number }> = [];
  let initialTombstones: Tombstone[] = [];
  let initialTotalCount = 0;

  try {
    const client = getClient();

    // 병렬로 3개 쿼리 실행
    const [markersResult, trendingResult, tombstonesResult] = await Promise.all(
      [
        // 1. 글로벌 핫 마커 30개 (지도용)
        client.query<MarkersQueryResult>(HOT_MARKERS_QUERY, {
          first: 30,
          filter: { isAscended: false }
        }),
        // 2. 트렌딩 해시태그 15개
        client.query<TrendingHashtagsResult>(TRENDING_HASHTAGS_QUERY, {
          limit: 15
        }),
        // 3. 초기 리스트 20개 (Hot 정렬, 글로벌)
        client.query<TombstonesQueryResult>(TOMBSTONES_QUERY, {
          first: 20,
          filter: { isAscended: false },
          sort: { field: 'HOT', direction: 'DESC' }
        })
      ]
    );

    // 마커 변환
    if (markersResult.data?.tombstones.edges) {
      initialMarkers = markersResult.data.tombstones.edges
        .map((edge) => nodeToMarkerData(edge.node, 1)) // priority 1 = Hot
        .filter((m): m is MarkerData => m !== null);
    }

    // 트렌딩 해시태그
    if (trendingResult.data?.trendingHashtags) {
      initialTrendingHashtags = trendingResult.data.trendingHashtags;
    }

    // 초기 리스트
    if (tombstonesResult.data?.tombstones) {
      initialTombstones = tombstonesResult.data.tombstones.edges.map(
        (e) => e.node
      );
      initialTotalCount = tombstonesResult.data.tombstones.totalCount;
    }
  } catch (error) {
    // SSR 실패 시 클라이언트에서 fetch
    console.warn('[Map SSR] Failed to prefetch:', error);
  }

  return (
    <MapPageClient
      initialLat={lat}
      initialLng={lng}
      initialZoom={zoom}
      initialHashtag={hashtag}
      initialCategory={category}
      focusTombstoneId={focusId}
      initialMarkers={initialMarkers}
      initialTrendingHashtags={initialTrendingHashtags}
      initialTombstones={initialTombstones}
      initialTotalCount={initialTotalCount}
    />
  );
}
