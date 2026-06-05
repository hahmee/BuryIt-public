# 상태 관리

> 공개 스냅샷 기준 상태 관리 메모. **데이터의 진원지를 어디에 둘지** 결정하기 위한 규칙. graphcache 메커니즘은 [architecture.md §3](./architecture.md) 참고.

## 데이터 진원지 4곳

| 소스 | 무엇을 담는가 | 수명 | 공유 범위 |
| --- | --- | --- | --- |
| **urql cache** (graphcache) | 서버에서 온 모든 데이터 | 페이지 새로고침까지 + invalidate 규칙 | 전체 앱 |
| **AuthContext** + 쿠키 | 로그인 세션 (`me` 쿼리) | refresh 토큰 만료까지 | 전체 앱 |
| **zustand stores** | 클라이언트 전용 UI/필터 상태 | 페이지 새로고침까지 (메모리) | 전체 앱 |
| **URL** (`searchParams`) | 공유·북마크 가능해야 하는 상태 | URL이 같으면 영구 | URL 단위 |

`React.useState` / `useReducer`는 **단일 컴포넌트 내부에서만 의미 있는 상태**에 사용 — 위 4곳에 두지 않는 모든 것.

## 결정 트리 (이 데이터를 어디에 둘까?)

```
1. 서버에서 가져온 데이터인가?
   → 예: urql cache. 끝.
   (캐시 정책·optimistic·invalidate는 src/lib/urql/graphcache.ts 한 곳에 집중)

2. 인증 세션인가?
   → 예: AuthContext + 쿠키 (직접 쿠키 다루지 말 것 — middleware/ensure-session 흐름 참고)

3. URL로 공유·북마크 가능해야 하는가?
   (예: 지도 뷰포트, 필터, 탭, 검색어 — 링크를 열면 같은 화면이 떠야 하는 것)
   → 예: URL searchParams (`useSearchParams` + `router.replace`).
        nuqs(설치되어 있음, NuqsAdapter는 root layout)을 우선 검토.

4. 페이지 새로고침 후 사라져도 되지만, 여러 컴포넌트가 공유해야 하는가?
   → 예: zustand store
     - 도메인 한정이면 `src/features/<도메인>/stores/`
     - 도메인 횡단이면 `src/stores/`

5. 위 어느 것도 아니면
   → 단일 컴포넌트 useState/useReducer
```

## 현재 zustand stores (사실 표)

> 빈도 변경되므로 새 store 추가/삭제 시 이 표 갱신.

### 전역 (`src/stores/`)

| Store | 책임 | 주요 상태 |
| --- | --- | --- |
| `locationStore` | 사용자 geolocation + 역지오코딩 국가 | `userLocation`, `hasPermission`, `isDenied`, `lastUpdated` (5분 캐시 자체 보유) |
| `layoutStore` | 앱 셸 토글 | `sidebarCollapsed`, `mobileMenuOpen`, `isStarMode` |

### 도메인 (`src/features/<도메인>/stores/`)

| Store | 책임 | 주요 상태 |
| --- | --- | --- |
| `map/stores/mapStore` | 지도 화면 UI/필터/선택 | `ui` (배타적 `activePanel`, `viewMode`, `buryMode`, `leftPanelOpen`), `filters` (tags, timePeriod, ascended, category), `selection` (markerId, coords, hoveredId) |
| `feed/stores/feedStore` | 피드 필터 | `country`, `hashtag`, `sortBy`, `searchQuery` |
| `explore/stores/exploreStore` | 탐색 화면 탭/검색/필터 | `activeTab`, `searchQuery` + `debouncedQuery`, `selectedCountry`, `selectedCategory` |

각 store는 `devtools` 미들웨어 + selector hooks(예: `useMapActivePanel`)로 **부분 구독을 강제**한다. 새 store 작성 시 selector를 함께 export.

zustand devtools 활성 dev (Redux DevTools 패널에서 store 상태 추적):

```bash
pnpm dev
# 브라우저 Redux DevTools → 각 store 이름 선택 (mapStore, feedStore, exploreStore, ...)
```

## 안티패턴 (해서는 안 되는 것)

> **Why:** 데이터의 진원지가 두 곳이 되는 순간 두 사본이 어긋나기 시작한다 — 디버깅 비용은 진원지 수의 제곱으로 증가.

1. **urql 캐시를 zustand에 복사하기** — 서버 데이터의 진원지는 urql cache 하나. zustand에 다시 넣으면 즉시 두 진원지가 어긋난다. 필요하면 graphcache `resolvers`로 캐시에서 derive.
2. **URL state를 store에 미러링하기** — `searchParams`를 store에 useEffect로 sync하지 말 것. URL이 진원지면 컴포넌트가 직접 `useSearchParams()`로 읽는다. (탐색·피드의 `searchQuery`가 store에 있는 건 URL 노출이 필요 없는 단기 입력값이기 때문 — URL로 빼고 싶으면 nuqs로 옮기고 store에서 제거.)
3. **단일 컴포넌트만 쓰는 상태를 store에 두기** — 응집도 깨짐. `useState`로 충분.
4. **store에서 fetch / mutation 호출하기** — `locationStore.fetchLocation`은 브라우저 API(`navigator.geolocation`)를 부르므로 예외. 그 외 서버 데이터 호출은 urql `useQuery`/`useMutation`만.

## nuqs 현황 (의도적으로 적어둠)

`nuqs`와 `NuqsAdapter`는 `src/app/layout.tsx`에 설치되어 있지만 **현재 `useQueryState` 호출 0건**. 새로 URL 공유 가능 상태를 추가할 때 nuqs를 first-class로 사용한다 — 일관된 직렬화/디코딩이 필요해지면 그때부터 강제.

기존 zustand에 들어 있는 필터들 중 URL로 빼는 것이 자연스러운 것(예: `feedStore.country`, `mapStore.filters`)은 점진적으로 nuqs로 이전 가능. 별도 마이그레이션 결정은 ADR로 남길 것.

> 지도 도메인의 4-way 상태 분담(URL · 로컬 state · `mapStore` · urql cache) 실제 사례는 [docs/map.md §3](./map.md) 참고.
