'use client';

import { useMemo } from 'react';
import { useQuery } from '@urql/next';
import {
  HOT_PLACES_BY_BOUNDS_QUERY,
  GLOBAL_HOT_PLACES_QUERY,
  NEARBY_POPULAR_PLACES_QUERY
} from '@/features/feed/api/queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { Bounds } from '@/features/map/components';
import {
  Bank,
  Palette,
  Ticket,
  Trophy,
  Church,
  Mosque,
  Synagogue,
  HandsPraying,
  FlowerLotus,
  Airplane,
  Train,
  Subway,
  Bus,
  Storefront,
  ForkKnife,
  Coffee,
  BeerStein,
  FilmSlate,
  MusicNotes,
  Park,
  Umbrella,
  Mountains,
  GraduationCap,
  Student,
  Books,
  Bed,
  Hospital,
  MapPin,
  Pill,
  FirstAid,
  PawPrint,
  Fish,
  Cross,
  Coins,
  Drop,
  Barbell,
  Tent,
  BowlingBall,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react';

// ============================================
// Types
// ============================================

export interface TrendingHashtag {
  tag: string;
  count: number;
}

export interface PlaceInViewport {
  id: string;
  googlePlaceId: string;
  name: string;
  slug: string;
  city?: string | null;
  country?: string | null;
  latitude: number;
  longitude: number;
  tombstoneCount: number;
  ascendedCount: number;
  totalRespects: number;
  todayBuriedCount: number;
  primaryType?: string | null;
  trendingHashtags?: TrendingHashtag[];
}

export interface UsePlacesInViewportOptions {
  bounds: Bounds | null;
  limit?: number;
  debounceMs?: number;
  enabled?: boolean;
}

export interface UsePlacesInViewportResult {
  places: PlaceInViewport[];
  fetching: boolean;
  error: Error | undefined;
  refetch: () => void;
  /** true if showing global hot places (viewport is too large) */
  isGlobal: boolean;
}

// ============================================
// Constants
// ============================================

// Bounds size thresholds for switching to global mode
// If lat range > 60° or lng range > 120° → use global hot places
const GLOBAL_LAT_THRESHOLD = 60;
const GLOBAL_LNG_THRESHOLD = 120;

// ============================================
// Place Type → Phosphor Icon 변환
// ============================================

const TYPE_TO_ICON: Record<string, PhosphorIcon> = {
  // 관광/랜드마크
  tourist_attraction: Bank,
  landmark: Bank,
  monument: Bank,
  museum: Bank,
  art_gallery: Palette,

  // 종교
  church: Church,
  mosque: Mosque,
  temple: HandsPraying,
  hindu_temple: HandsPraying,
  buddhist_temple: FlowerLotus,
  place_of_worship: HandsPraying,
  synagogue: Synagogue,

  // 교통
  airport: Airplane,
  train_station: Train,
  subway_station: Subway,
  bus_station: Bus,

  // 쇼핑/음식
  shopping_mall: Storefront,
  restaurant: ForkKnife,
  cafe: Coffee,
  bar: BeerStein,

  // 엔터테인먼트
  stadium: Trophy,
  amusement_park: Ticket,
  movie_theater: FilmSlate,
  night_club: MusicNotes,

  // 자연
  park: Park,
  beach: Umbrella,
  mountain: Mountains,

  // 교육
  university: GraduationCap,
  school: Student,
  library: Books,

  // 숙박
  hotel: Bed,
  lodging: Bed,

  // 의료
  hospital: Hospital,
  pharmacy: Pill,
  doctor: FirstAid,

  // 기타
  zoo: PawPrint,
  aquarium: Fish,
  cemetery: Cross,
  casino: Coins,
  spa: Drop,
  gym: Barbell,
  campground: Tent,
  bowling_alley: BowlingBall
};

export function getPlaceIcon(primaryType?: string | null): PhosphorIcon {
  if (!primaryType) return MapPin;
  return TYPE_TO_ICON[primaryType] || MapPin;
}

// ============================================
// Helpers
// ============================================

/**
 * Calculate if bounds are large enough to switch to global mode
 */
function isGlobalBounds(bounds: Bounds): boolean {
  const latRange = Math.abs(bounds.northEast.lat - bounds.southWest.lat);
  const lngRange = Math.abs(bounds.northEast.lng - bounds.southWest.lng);

  return latRange > GLOBAL_LAT_THRESHOLD || lngRange > GLOBAL_LNG_THRESHOLD;
}

// ============================================
// Hook
// ============================================

export function usePlacesInViewport({
  bounds,
  limit = 10,
  debounceMs = 300,
  enabled = true
}: UsePlacesInViewportOptions): UsePlacesInViewportResult {
  // Debounced bounds (공통 훅 사용)
  const debouncedBounds = useDebouncedValue(bounds, debounceMs);

  // Determine if we should use global mode
  const useGlobalMode = useMemo(() => {
    if (!debouncedBounds) return true; // Default to global if no bounds
    return isGlobalBounds(debouncedBounds);
  }, [debouncedBounds]);

  // Build variables for viewport query
  const viewportVariables = useMemo(() => {
    if (!debouncedBounds || useGlobalMode) return null;
    return {
      bounds: debouncedBounds,
      limit
    };
  }, [debouncedBounds, limit, useGlobalMode]);

  // Build variables for global query
  const globalVariables = useMemo(() => {
    if (!useGlobalMode) return null;
    return { limit };
  }, [limit, useGlobalMode]);

  // Viewport query (paused when in global mode)
  const [viewportResult, executeViewportQuery] = useQuery<{
    hotPlacesByBounds: PlaceInViewport[];
  }>({
    query: HOT_PLACES_BY_BOUNDS_QUERY,
    variables: viewportVariables || undefined,
    pause: !enabled || useGlobalMode || !viewportVariables
  });

  // Global query (paused when in viewport mode)
  const [globalResult, executeGlobalQuery] = useQuery<{
    popularPlaces: PlaceInViewport[];
  }>({
    query: GLOBAL_HOT_PLACES_QUERY,
    variables: globalVariables || undefined,
    pause: !enabled || !useGlobalMode
  });

  const refetch = () => {
    if (useGlobalMode) {
      executeGlobalQuery({ requestPolicy: 'network-only' });
    } else {
      executeViewportQuery({ requestPolicy: 'network-only' });
    }
  };

  // Select the appropriate result
  const places = useGlobalMode
    ? (globalResult.data?.popularPlaces ?? [])
    : (viewportResult.data?.hotPlacesByBounds ?? []);

  const fetching = useGlobalMode
    ? globalResult.fetching
    : viewportResult.fetching;

  const error = useGlobalMode ? globalResult.error : viewportResult.error;

  return {
    places,
    fetching,
    error,
    refetch,
    isGlobal: useGlobalMode
  };
}

// ============================================
// Nearby Places Hook
// ============================================

export type NearbySource = 'NEARBY' | 'SAME_COUNTRY' | 'GLOBAL';

export interface UseNearbyPlacesOptions {
  lat: number | null;
  lng: number | null;
  country?: string | null;
  limit?: number;
  enabled?: boolean;
}

export interface UseNearbyPlacesResult {
  places: PlaceInViewport[];
  source: NearbySource | null;
  fetching: boolean;
  error: Error | undefined;
  refetch: () => void;
}

const SOURCE_LABELS: Record<NearbySource, string> = {
  NEARBY: 'Near You',
  SAME_COUNTRY: 'Popular in Your Country',
  GLOBAL: 'Popular Worldwide'
};

export function getNearbySourceLabel(source: NearbySource | null): string {
  if (!source) return 'Near You';
  return SOURCE_LABELS[source] || 'Near You';
}

export function useNearbyPlaces({
  lat,
  lng,
  country,
  limit = 5,
  enabled = true
}: UseNearbyPlacesOptions): UseNearbyPlacesResult {
  const variables = useMemo(() => {
    if (lat === null || lng === null) return null;
    return {
      lat,
      lng,
      country: country || undefined,
      limit
    };
  }, [lat, lng, country, limit]);

  const shouldPause = !enabled || !variables;

  const [result, executeQuery] = useQuery<{
    nearbyPopularPlaces: {
      places: PlaceInViewport[];
      source: NearbySource;
    };
  }>({
    query: NEARBY_POPULAR_PLACES_QUERY,
    variables: variables || undefined,
    pause: shouldPause
  });

  const refetch = () => {
    executeQuery({ requestPolicy: 'network-only' });
  };

  return {
    places: result.data?.nearbyPopularPlaces?.places ?? [],
    source: result.data?.nearbyPopularPlaces?.source ?? null,
    fetching: result.fetching,
    error: result.error,
    refetch
  };
}
