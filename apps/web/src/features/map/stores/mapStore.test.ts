import { describe, it, expect, beforeEach } from 'vitest';
import { useMapStore } from './mapStore';

const initialSnapshot = useMapStore.getState();

describe('mapStore', () => {
  beforeEach(() => {
    useMapStore.setState(initialSnapshot, true);
  });

  describe('UI 액션', () => {
    it('초기 activePanel 은 none 이다', () => {
      // GIVEN - 초기 상태
      // WHEN - 아무 액션도 없음
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('none');
    });

    it("openPanel('liveFeed') 호출 시 activePanel 이 liveFeed 가 된다", () => {
      // GIVEN
      const { openPanel } = useMapStore.getState();
      // WHEN
      openPanel('liveFeed');
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('liveFeed');
    });

    it("openPanel 은 배타적이다 — liveFeed 열린 상태에서 openPanel('hotInView') 호출 시 activePanel 이 hotInView 로만 바뀐다", () => {
      // GIVEN
      useMapStore.setState((state) => ({
        ui: { ...state.ui, activePanel: 'liveFeed' }
      }));
      const { openPanel } = useMapStore.getState();
      // WHEN
      openPanel('hotInView');
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('hotInView');
    });

    it('closePanel() 호출 시 activePanel 이 none 으로 복원된다', () => {
      // GIVEN
      useMapStore.setState((state) => ({
        ui: { ...state.ui, activePanel: 'liveFeed' }
      }));
      const { closePanel } = useMapStore.getState();
      // WHEN
      closePanel();
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('none');
    });

    it("togglePanel('liveFeed') 두 번 호출 시 활성화 → 비활성화 된다 (none)", () => {
      // GIVEN
      const { togglePanel } = useMapStore.getState();
      // WHEN
      togglePanel('liveFeed');
      togglePanel('liveFeed');
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('none');
    });

    it("togglePanel('liveFeed') 호출 시 다른 패널이 열려 있어도 liveFeed 로 교체된다", () => {
      // GIVEN
      useMapStore.setState((state) => ({
        ui: { ...state.ui, activePanel: 'hotInView' }
      }));
      const { togglePanel } = useMapStore.getState();
      // WHEN
      togglePanel('liveFeed');
      // THEN
      expect(useMapStore.getState().ui.activePanel).toBe('liveFeed');
    });

    it('setBuryMode(true) 호출 시 buryMode 만 변경되고 activePanel 은 영향 없다', () => {
      // GIVEN
      useMapStore.setState((state) => ({
        ui: { ...state.ui, activePanel: 'liveFeed' }
      }));
      const { setBuryMode } = useMapStore.getState();
      // WHEN
      setBuryMode(true);
      // THEN
      const { ui } = useMapStore.getState();
      expect(ui.buryMode).toBe(true);
      expect(ui.activePanel).toBe('liveFeed');
    });

    it('toggleBuryMode() 호출 시 buryMode 가 토글된다', () => {
      // GIVEN
      const { toggleBuryMode } = useMapStore.getState();
      // WHEN
      toggleBuryMode();
      // THEN
      expect(useMapStore.getState().ui.buryMode).toBe(true);
    });
  });

  describe('필터 액션', () => {
    it("setSelectedTags(['a','b']) 호출 시 filters.selectedTags 가 정확히 그 배열이 된다", () => {
      // GIVEN
      const { setSelectedTags } = useMapStore.getState();
      // WHEN
      setSelectedTags(['a', 'b']);
      // THEN
      expect(useMapStore.getState().filters.selectedTags).toEqual(['a', 'b']);
    });

    it("toggleTag('x') 호출 시 selectedTags 에 없으면 추가된다", () => {
      // GIVEN
      const { toggleTag } = useMapStore.getState();
      // WHEN
      toggleTag('x');
      // THEN
      expect(useMapStore.getState().filters.selectedTags).toContain('x');
    });

    it("toggleTag('x') 호출 시 selectedTags 에 있으면 제거된다", () => {
      // GIVEN
      useMapStore.setState((state) => ({
        filters: { ...state.filters, selectedTags: ['x', 'y'] }
      }));
      const { toggleTag } = useMapStore.getState();
      // WHEN
      toggleTag('x');
      // THEN
      const tags = useMapStore.getState().filters.selectedTags;
      expect(tags).not.toContain('x');
      expect(tags).toContain('y');
    });
  });

  describe('Selection 액션', () => {
    it('selectMarker(id, coords) 호출 시 selectedMarkerId 와 selectedMarkerCoords 가 설정된다', () => {
      // GIVEN
      const { selectMarker } = useMapStore.getState();
      const coords = { lat: 37.5, lng: 127.0 };
      // WHEN
      selectMarker('marker-1', coords);
      // THEN
      const { selection } = useMapStore.getState();
      expect(selection.selectedMarkerId).toBe('marker-1');
      expect(selection.selectedMarkerCoords).toEqual(coords);
    });

    it('selectMarker 호출 시 hoveredId 는 null 로 reset 된다', () => {
      // GIVEN
      useMapStore.setState((state) => ({
        selection: { ...state.selection, hoveredId: 'hovered-1' }
      }));
      const { selectMarker } = useMapStore.getState();
      // WHEN
      selectMarker('marker-1', { lat: 37.5, lng: 127.0 });
      // THEN
      expect(useMapStore.getState().selection.hoveredId).toBeNull();
    });

    it('clearSelection() 호출 시 selection 의 모든 필드가 초기값으로 reset 된다', () => {
      // GIVEN
      useMapStore.setState({
        selection: {
          selectedMarkerId: 'marker-1',
          selectedMarkerCoords: { lat: 37.5, lng: 127.0 },
          hoveredId: 'hovered-1'
        }
      });
      const { clearSelection } = useMapStore.getState();
      // WHEN
      clearSelection();
      // THEN
      const { selection } = useMapStore.getState();
      expect(selection.selectedMarkerId).toBeNull();
      expect(selection.selectedMarkerCoords).toBeNull();
      expect(selection.hoveredId).toBeNull();
    });
  });
});
