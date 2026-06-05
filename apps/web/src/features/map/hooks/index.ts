/**
 * Map Hooks - Barrel Export
 */

// Core hooks
export {
  useMapMarkers,
  type UseMapMarkersOptions,
  type UseMapMarkersResult
} from './useMapMarkers';
export {
  useMapFilters,
  type UseMapFiltersOptions,
  type UseMapFiltersResult
} from './useMapFilters';
export {
  useMapViewMode,
  type UseMapViewModeOptions,
  type UseMapViewModeResult
} from './useMapViewMode';
export {
  useLiveFeed,
  type UseLiveFeedOptions,
  type UseLiveFeedResult,
  // LiveBurial은 types.ts에서 export됨
  type LiveTombstone
} from './useLiveFeed';
export {
  useMapUrlSync,
  type UseMapUrlSyncOptions,
  type UseMapUrlSyncResult,
  type MapUrlState
} from './useMapUrlSync';
export {
  useMapSearch,
  type UseMapSearchOptions,
  type UseMapSearchResult,
  type HashtagResult
} from './useMapSearch';

// Interaction hooks
export {
  useRespect,
  type UseRespectOptions,
  type UseRespectResult
} from './useRespect';
export {
  useBuryPin,
  type UseBuryPinOptions,
  type UseBuryPinResult
} from './useBuryPin';

// Location & Clustering hooks
export {
  useMapLocation,
  type UseMapLocationOptions,
  type UseMapLocationResult,
  type UserLocation
} from './useMapLocation';
// Viewport-based tombstones (Airbnb style)
export {
  useTombstonesInViewport,
  type UseTombstonesInViewportOptions,
  type UseTombstonesInViewportResult
} from './useTombstonesInViewport';
