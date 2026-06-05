/**
 * Map Store
 *
 * Map 페이지 전역 상태 관리
 * - Panel 상태 (배타적: 한 번에 하나만 열림)
 * - Filter 상태
 * - Selection 상태
 * - View 상태
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// ============================================
// Types
// ============================================

export type ViewMode = 'cluster' | 'markers';
export type TimePeriod = 'all' | 'week' | 'month' | 'year';
export type AscendedFilter = 'all' | 'active' | 'ascended';
export type HotInViewTab = 'places' | 'tombstones';

// 배타적 패널 (한 번에 하나만 열림)
export type ActivePanel =
  | 'none'
  | 'liveFeed'
  | 'hotInView'
  | 'nearMe'
  | 'filter'
  | 'landmark'
  | 'share';

export interface MapFilters {
  selectedTags: string[];
  timePeriod: TimePeriod;
  ascendedFilter: AscendedFilter;
  selectedCategory: string | null;
  selectedLandmarkCategory: string;
}

export interface MapSelection {
  selectedMarkerId: string | null;
  selectedMarkerCoords: { lat: number; lng: number } | null;
  hoveredId: string | null;
}

export interface MapUIState {
  // View
  viewMode: ViewMode;
  buryMode: boolean;
  leftPanelOpen: boolean;

  // Panel (배타적)
  activePanel: ActivePanel;
  hotInViewTab: HotInViewTab;

  // 개별 토글 (배타적이지 않음)
  showHotspots: boolean;
  mapLinkCopied: boolean;
}

interface MapStore {
  // UI State
  ui: MapUIState;

  // Filters
  filters: MapFilters;

  // Selection
  selection: MapSelection;

  // UI Actions
  setViewMode: (mode: ViewMode) => void;
  toggleBuryMode: () => void;
  setBuryMode: (mode: boolean) => void;
  setLeftPanelOpen: (open: boolean) => void;
  toggleLeftPanel: () => void;

  // Panel Actions (배타적)
  openPanel: (panel: ActivePanel) => void;
  closePanel: () => void;
  togglePanel: (panel: ActivePanel) => void;
  setHotInViewTab: (tab: HotInViewTab) => void;

  // Hotspots
  toggleHotspots: () => void;
  setShowHotspots: (show: boolean) => void;

  // Map Link
  setMapLinkCopied: (copied: boolean) => void;

  // Filter Actions
  setSelectedTags: (tags: string[]) => void;
  toggleTag: (tag: string) => void;
  setTimePeriod: (period: TimePeriod) => void;
  setAscendedFilter: (filter: AscendedFilter) => void;
  setSelectedCategory: (category: string | null) => void;
  setSelectedLandmarkCategory: (category: string) => void;
  clearFilters: () => void;
  hasActiveFilters: () => boolean;

  // Selection Actions
  selectMarker: (id: string, coords: { lat: number; lng: number }) => void;
  clearSelection: () => void;
  setHoveredId: (id: string | null) => void;

  // Reset
  reset: () => void;
}

// ============================================
// Initial State
// ============================================

const initialUI: MapUIState = {
  viewMode: 'cluster',
  buryMode: false,
  leftPanelOpen: true,
  activePanel: 'none',
  hotInViewTab: 'places',
  showHotspots: true,
  mapLinkCopied: false
};

const initialFilters: MapFilters = {
  selectedTags: [],
  timePeriod: 'all',
  ascendedFilter: 'all',
  selectedCategory: null,
  selectedLandmarkCategory: 'all'
};

const initialSelection: MapSelection = {
  selectedMarkerId: null,
  selectedMarkerCoords: null,
  hoveredId: null
};

// ============================================
// Store
// ============================================

export const useMapStore = create<MapStore>()(
  devtools(
    (set, get) => ({
      // State
      ui: initialUI,
      filters: initialFilters,
      selection: initialSelection,

      // UI Actions
      setViewMode: (mode) =>
        set(
          (state) => ({ ui: { ...state.ui, viewMode: mode } }),
          false,
          'setViewMode'
        ),

      toggleBuryMode: () =>
        set(
          (state) => ({ ui: { ...state.ui, buryMode: !state.ui.buryMode } }),
          false,
          'toggleBuryMode'
        ),

      setBuryMode: (mode) =>
        set(
          (state) => ({ ui: { ...state.ui, buryMode: mode } }),
          false,
          'setBuryMode'
        ),

      setLeftPanelOpen: (open) =>
        set(
          (state) => ({ ui: { ...state.ui, leftPanelOpen: open } }),
          false,
          'setLeftPanelOpen'
        ),

      toggleLeftPanel: () =>
        set(
          (state) => ({
            ui: { ...state.ui, leftPanelOpen: !state.ui.leftPanelOpen }
          }),
          false,
          'toggleLeftPanel'
        ),

      // Panel Actions (배타적)
      openPanel: (panel) =>
        set(
          (state) => ({ ui: { ...state.ui, activePanel: panel } }),
          false,
          'openPanel'
        ),

      closePanel: () =>
        set(
          (state) => ({ ui: { ...state.ui, activePanel: 'none' } }),
          false,
          'closePanel'
        ),

      togglePanel: (panel) =>
        set(
          (state) => ({
            ui: {
              ...state.ui,
              activePanel: state.ui.activePanel === panel ? 'none' : panel
            }
          }),
          false,
          'togglePanel'
        ),

      setHotInViewTab: (tab) =>
        set(
          (state) => ({ ui: { ...state.ui, hotInViewTab: tab } }),
          false,
          'setHotInViewTab'
        ),

      // Hotspots
      toggleHotspots: () =>
        set(
          (state) => ({
            ui: { ...state.ui, showHotspots: !state.ui.showHotspots }
          }),
          false,
          'toggleHotspots'
        ),

      setShowHotspots: (show) =>
        set(
          (state) => ({ ui: { ...state.ui, showHotspots: show } }),
          false,
          'setShowHotspots'
        ),

      // Map Link
      setMapLinkCopied: (copied) =>
        set(
          (state) => ({ ui: { ...state.ui, mapLinkCopied: copied } }),
          false,
          'setMapLinkCopied'
        ),

      // Filter Actions
      setSelectedTags: (tags) =>
        set(
          (state) => ({ filters: { ...state.filters, selectedTags: tags } }),
          false,
          'setSelectedTags'
        ),

      toggleTag: (tag) =>
        set(
          (state) => {
            const tags = state.filters.selectedTags;
            const newTags = tags.includes(tag)
              ? tags.filter((t) => t !== tag)
              : [...tags, tag];
            return { filters: { ...state.filters, selectedTags: newTags } };
          },
          false,
          'toggleTag'
        ),

      setTimePeriod: (period) =>
        set(
          (state) => ({ filters: { ...state.filters, timePeriod: period } }),
          false,
          'setTimePeriod'
        ),

      setAscendedFilter: (filter) =>
        set(
          (state) => ({
            filters: { ...state.filters, ascendedFilter: filter }
          }),
          false,
          'setAscendedFilter'
        ),

      setSelectedCategory: (category) =>
        set(
          (state) => ({
            filters: { ...state.filters, selectedCategory: category }
          }),
          false,
          'setSelectedCategory'
        ),

      setSelectedLandmarkCategory: (category) =>
        set(
          (state) => ({
            filters: { ...state.filters, selectedLandmarkCategory: category }
          }),
          false,
          'setSelectedLandmarkCategory'
        ),

      clearFilters: () =>
        set({ filters: initialFilters }, false, 'clearFilters'),

      hasActiveFilters: () => {
        const { filters } = get();
        return (
          filters.selectedTags.length > 0 ||
          filters.timePeriod !== 'all' ||
          filters.ascendedFilter !== 'all' ||
          filters.selectedCategory !== null
        );
      },

      // Selection Actions
      selectMarker: (id, coords) =>
        set(
          {
            selection: {
              selectedMarkerId: id,
              selectedMarkerCoords: coords,
              hoveredId: null
            }
          },
          false,
          'selectMarker'
        ),

      clearSelection: () =>
        set({ selection: initialSelection }, false, 'clearSelection'),

      setHoveredId: (id) =>
        set(
          (state) => ({ selection: { ...state.selection, hoveredId: id } }),
          false,
          'setHoveredId'
        ),

      // Reset
      reset: () =>
        set(
          {
            ui: initialUI,
            filters: initialFilters,
            selection: initialSelection
          },
          false,
          'reset'
        )
    }),
    { name: 'MapStore' }
  )
);

// ============================================
// Selector Hooks (성능 최적화)
// ============================================

// UI Selectors
export const useMapViewMode = () => useMapStore((s) => s.ui.viewMode);
export const useMapBuryMode = () => useMapStore((s) => s.ui.buryMode);
export const useMapLeftPanel = () => useMapStore((s) => s.ui.leftPanelOpen);
export const useMapActivePanel = () => useMapStore((s) => s.ui.activePanel);
export const useMapHotInViewTab = () => useMapStore((s) => s.ui.hotInViewTab);
export const useMapShowHotspots = () => useMapStore((s) => s.ui.showHotspots);

// Filter Selectors
export const useMapFilters = () => useMapStore((s) => s.filters);
export const useMapSelectedTags = () =>
  useMapStore((s) => s.filters.selectedTags);
export const useMapTimePeriod = () => useMapStore((s) => s.filters.timePeriod);
export const useMapAscendedFilter = () =>
  useMapStore((s) => s.filters.ascendedFilter);
export const useMapSelectedCategory = () =>
  useMapStore((s) => s.filters.selectedCategory);

// Selection Selectors
export const useMapSelection = () => useMapStore((s) => s.selection);
export const useMapSelectedMarkerId = () =>
  useMapStore((s) => s.selection.selectedMarkerId);

// Panel 상태 확인 헬퍼
export const useIsPanel = (panel: ActivePanel) =>
  useMapStore((s) => s.ui.activePanel === panel);
