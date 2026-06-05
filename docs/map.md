# 지도 도메인

> 공개 스냅샷 기준 지도 도메인 메모. `MapView.tsx`, 지도 hooks, 지도 components의 데이터 흐름을 한 장으로 정리한다.

## 1. 시스템 한 장

```mermaid
graph TB
    URL["URL searchParams<br/>lat·lng·zoom·hashtag·category·id"]
    SYNC["useMapUrlSync<br/>shallow replace · 500ms debounce"]
    VS["useMapViewState<br/>viewState · bounds · autoRotation"]
    Q["뷰포트 쿼리 (urql, debounced bounds)<br/>useTombstones·Markers·Places·TrendingHashtags·LiveFeed(ws)"]
    MC["MapCanvas (react-map-gl)<br/>GeoJSON Source: cluster · clusterRadius=40 · clusterMaxZoom=16<br/>Layer: src/features/map/constants/mapLayers.ts"]
    URL <--> SYNC <--> VS --> Q --> MC
    MC -->|클릭| SEL["mapStore.selection → Floating/Tombstone/PlaceDetailPanel"]
    MC -->|Bury Mode| BP["useBuryPin → MapDroppedPinPanel"]
```

## 2. 클러스터링 — Mapbox 네이티브

직접 `Supercluster`/`Delaunay` 호출 0건. Mapbox GL `Source` 옵션으로 위임 — 클러스터 색상·크기·전환은 **Mapbox 표현식**(step/interpolate)으로 `mapLayers.ts` 한 곳에서만. JS 후처리 금지.

```tsx
<Source id='tombstones' type='geojson' data={markersGeoJson}
        cluster clusterRadius={40} clusterMaxZoom={16}>
  <Layer {...clusterCircleBgLayer} /><Layer {...clusterCircleTextLayer} />
</Source>
```

> `package.json` 직접 deps 의 `supercluster` 는 mapbox-gl transitive 라 직접 줄 제거 가능. `d3-delaunay` 는 미사용 — 제거 후보.

## 3. 상태 분담

지도 화면 상태는 4 곳에 분산. 책임 절대 섞지 않음.

| 어디 | 무엇 | 왜 |
| --- | --- | --- |
| **URL** (`useMapUrlSync`) | `lat`·`lng`·`zoom`·`hashtag`·`category`·`id` | 공유·북마크·새로고침 후에도 동일 화면 |
| **로컬 state** (`useMapViewState`) | `viewState`(라이브 좌표)·`bounds`·`isUserInteracting`·`isAutoRotating` | 매 프레임 변경 → URL 에 매번 못 씀. debounce 후 한 번만. |
| **mapStore** (zustand) | `ui.activePanel`(배타적)·`viewMode`·`buryMode`·`leftPanelOpen`·`filters`·`selection` | 컴포넌트 공유 + URL 미노출 UI 상태 |
| **urql cache** | 모든 서버 데이터 | graphcache 정책: `src/lib/urql/graphcache.ts` ([architecture.md §3](./architecture.md)) |

`mapStore.filters` 와 URL 의 `hashtag`/`category` 는 의도적 **이중 표현** — URL 진입점/공유, store 토글 상태. 새 필터 위치는 [`docs/state-management.md`](./state-management.md) 결정 트리로.

## 4. 뷰포트 쿼리 패턴

`useTombstonesInViewport`·`useMarkersInViewport`·`usePlacesInViewport` 공통 골격 — 새 뷰포트 쿼리도 이 패턴:

1. `bounds` → `useDebouncedValue(bounds, 300ms)`
2. `bounds` null + `placeId`/`hashtag` 도 없음 → `pause: true`
3. `placeId`/`hashtag` 있으면 **bounds 무시** — 해당 장소/태그 전체 조회
4. cursor pagination (`first`, `after`)
5. SSR `initialData`/`initialTotalCount` 첫 렌더 사용
6. `requestPolicy: 'cache-and-network'` — 캐시 즉시 + 백그라운드 갱신

**`flyTo` 중 `pause=true`** — 매 프레임 bounds 변경되어 debounce 만으로는 쿼리 다발. 시작 시 pause, 도착 시 resume.

## 5. 모바일 vs 데스크톱

`MapView.tsx` 의 `useMediaQuery` 분기 → `MobileMapLayout` 또는 `MapCanvas + MapDesktopHeader/Sidebar/FloatingControls`. 전용: `components/mobile/`·`components/desktop/`. 공통: `MapView.tsx`·`FloatingDetailPanel`·`MapLandmarkPanel`. 새 UI 추가 시 두 레이아웃 모두 구현 — 한쪽만 만들면 반대 디바이스에서 깨짐.

## 6. 인터랙션 흐름

| 트리거 | 처리 |
| --- | --- |
| 클러스터 클릭 | Mapbox `cluster_id` expansion zoom → `flyTo` (이때 쿼리 pause) |
| 묘비 마커 클릭 | `mapStore.selectMarker(id,coords)` → Floating/TombstoneDetailPanel + `useTombstoneDetailWithComments` |
| 장소 마커 클릭 | `PlaceDetailPanel` + `PLACE_DETAIL_PANEL_QUERY` (cursor pagination) |
| Bury Mode + 빈 곳 클릭 | `useBuryPin` → `MapDroppedPinPanel` (장소 검색/선택 → 묻기) |

**배타적 패널 규칙**: `mapStore.ui.activePanel` 한 번에 하나 (`liveFeed`·`hotInView`·`nearMe`·`filter`·`landmark`·`share`·`none`). 새 패널은 enum 추가 + `openPanel` 사용 — 동시 오픈 금지.

자주 침: `pnpm codegen` · `pnpm test src/features/map`

## 7. 새 마커 종류 추가 체크리스트

1. GraphQL 쿼리 → `pnpm codegen`
2. `useXInViewport.ts` (§4 패턴)
3. `mapLayers.ts` Source/Layer 추가
4. `useMemo` 로 `FeatureCollection` 변환
5. `MapCanvas` `interactiveLayerIds` + `onLayerClick` 분기
6. 새 `ActivePanel` enum + 패널 컴포넌트 (배타적 규칙)
7. `components/mobile/` 대응 시트
8. URL 공유 필요? `useMapUrlSync` `MapUrlState` 에 키 추가
9. mutation 이 영향 주면 `graphcache.ts` `updates` 에 invalidation

## 8. 알려진 함정

- **bounds 를 raw 로 쿼리 var** — `useDebouncedValue(bounds, 300ms)` 미적용 시 드래그 한 번에 수십 번 호출.
- **`flyTo` 직후 즉시 쿼리** — `pause=true` 안 막으면 중간 좌표마다 쿼리.
- **`cluster=true` Source 의 GeoJSON 매 렌더 재생성** — `useMemo` 의존성 정확히. 참조 변경 시 Mapbox 클러스터 인덱스 재생성으로 깜빡임.
- **`projection: 'globe'`** — 줌 0~3 에서 lat/lng 가 평면과 다름. bounds 계산은 `useMapViewState.calculateBoundsFromViewState` 한 곳에 집중.
