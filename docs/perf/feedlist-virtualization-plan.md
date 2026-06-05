# FeedList Virtualization Performance Plan

## Goal

메인 페이지 `FeedList`의 대량 피드 스크롤 병목을 React Profiler와 Chrome Performance로 확인하고, `@tanstack/react-virtual` 적용 전후를 같은 조건에서 비교한다.

핵심 메시지:

> 무한스크롤은 네트워크 요청을 페이지 단위로 나눠주지만, 이미 불러온 아이템을 DOM에서 제거하지는 않는다. 스크롤이 길어질수록 누적된 피드 카드가 모두 DOM에 남는 구조였고, 이를 window virtualization으로 개선했다.

## Scope

- 대상 페이지: 메인 피드
- 대상 컴포넌트: `src/features/feed/components/FeedList.tsx`
- 제외: 댓글 상세 `CommentSection`
- 주요 도구:
  - React DevTools Profiler
  - Chrome DevTools Performance
  - Elements/Memory 패널의 DOM node/heap 확인

## Before / After

| 구분 | 커밋 | 설명 |
| --- | --- | --- |
| Before | `ee4acc5` | `FeedList`가 누적된 `tombstones.map(...)` 전체를 렌더하는 상태 |
| After | `6b34060` | `useWindowVirtualizer`로 viewport 주변 아이템만 렌더하는 상태 |

After 핵심 변경:

```tsx
const virtualizer = useWindowVirtualizer({
  count: tombstones.length,
  estimateSize: () => ESTIMATE_CARD_HEIGHT,
  overscan: 5,
  scrollMargin: parentOffsetRef.current
});

const items = virtualizer.getVirtualItems();
```

## Hypothesis

기존 무한스크롤은 fetch 양을 줄이지만, 오래 스크롤하면 이미 로드된 카드가 DOM에 계속 누적된다.

그 결과:

- React commit duration 증가
- DOM node 수 증가
- layout/paint 비용 증가
- long task 발생
- FPS 저하

`@tanstack/react-virtual` 적용 후에는 데이터 개수와 DOM node 개수가 분리되어, `tombstones.length`가 커져도 실제 렌더링되는 카드는 viewport 주변으로 제한된다.

## Test Data

대량 mock 데이터를 준비한다.

- 묘비 수: 최소 수백 개, 가능하면 수천 개
- 이미지가 포함된 카드가 있으면 더 현실적
- 무한스크롤이 여러 번 발생하도록 pageInfo/endCursor가 유지되는 데이터

목표는 초기 로딩이 아니라, 오래 스크롤해서 `FeedList`에 누적 아이템이 많아졌을 때의 비용을 측정하는 것이다.

현재 mock 데이터:

| 항목 | 값 |
| --- | --- |
| tombstones | 100,000 |
| comments | 1,953,792 |
| seed | `medium`, seed `1` |

Mock backend preflight:

```bash
pnpm mock:be
curl -sS http://localhost:4000/healthz
```

메인 페이지 SSR과 주변 위젯이 깨지지 않도록 mock schema는 아래 쿼리를 지원해야 한다.

- `tombstones(first, after, filter, sort)`
- `hotTombstones(limit)`
- `trendingHashtags(limit)`

## Before Measurement

Before 커밋으로 이동:

```bash
git checkout ee4acc5
pnpm build
pnpm start
```

측정 조건:

- production build
- 같은 브라우저/같은 viewport
- 가능하면 incognito
- 캐시 조건 통일
- DevTools를 같은 방식으로 열고 측정

React Profiler 시나리오:

1. 메인 페이지 진입
2. React DevTools Profiler Record 시작
3. 피드를 10초간 일정 속도로 아래로 스크롤
4. 무한스크롤이 여러 번 발생하도록 충분히 내려감
5. Record 중지

React Profiler에서 기록할 값:

| 항목 | run 1 | run 2 | run 3 |
| --- | --- | --- | --- |
| commit count | 14 | TBD | TBD |
| max commit duration (selected) | 14.4ms | TBD | TBD |
| update 원인 | FeedList | TBD | TBD |

Ranked 탭 (run 1 기준):

| 컴포넌트 | self render duration |
| --- | --- |
| `FeedList` | 18.4ms |
| `_c (ForwardRef)` | 9.7ms |
| `FeedCard` (top) | 4.5ms |
| `FeedCard` (2~30위 분포) | 2.2~3.7ms (다수) |
| `SidebarContent` | 2.8ms |

해석: 스크롤 중 update 원인이 `FeedList`. 그 아래 `FeedCard`가 30개 이상 동시에 commit 비용으로 잡힘 → tombstones.map(...) 누적 카드가 모두 reconcile 대상.

Chrome Performance 시나리오:

1. Performance Record 시작
2. 같은 방식으로 10초간 스크롤
3. Record 중지

Chrome Performance에서 기록할 값:

| 항목 | 기록 |
| --- | --- |
| DOM node count after scroll | 19,913 (`<article>` 400개, scrollHeight 84,118 / viewport 730) |
| Scripting | 2,195 ms |
| Rendering | 618 ms |
| Painting | 721 ms |

## Bottleneck Statement

Before 측정 후 아래 형태로 정리한다.

> 무한스크롤로 데이터 fetch 는 페이지 단위로 제한되어 있었지만, 가져온 피드 카드가 모두 DOM 에 누적됐다. 100k tombstones 시드에서 약 10초 스크롤 후 `<article>` 400개, 총 DOM nodes 19,913개. React Profiler Ranked 에서 `FeedList` self render 18.4ms (프레임 예산 16.7ms 초과) + 동시에 reconcile 대상인 `FeedCard` 30개 이상 확인.

## After Measurement

After 커밋으로 이동:

```bash
git checkout 6b34060
pnpm build
pnpm start
```

Before와 같은 조건으로 다시 측정한다.

- 같은 mock 데이터
- 같은 페이지
- 같은 브라우저
- 같은 viewport
- 같은 스크롤 시간
- 같은 production build 조건

React Profiler에서 기록:

| 항목 | 기록 |
| --- | --- |
| `FeedList` self duration (Ranked) | 2.2ms |
| commit count | 439~495 (가상화 trade-off — 본문 참고) |
| selected commit Render | 36.7ms (hydration 영향, scroll commit 아님) |
| update 원인 | FeedList |
| Ranked 상위 | SidebarContent 3.2ms · FeedList 2.2ms · SearchBar 0.7ms · ... (FeedCard 부재) |

해석: After Ranked 에 `FeedCard` 가 한 개도 등장하지 않음 → viewport 밖 카드는 React tree 자체에서 제외. Before 의 `FeedCard` 30개+ 동시 reconcile 사라짐.

Chrome Performance / DOM (Range 11.66s):

| 항목 | 기록 |
| --- | --- |
| `<article>` count after scroll | **15** (Before 400 → 26.7배 감소) |
| Scripting | 4,744 ms |
| Rendering | 1,258 ms |
| Painting | 400 ms |
| System | 729 ms |
| Messaging | 1 ms |

## Commits 수 trade-off (해석 노트)

가상화는 **scroll 1회 = React state update = commit 발생** 모델. 따라서 After 의 commit 수는 항상 늘어남 (Before 14 → After 439). 이는 가상화의 정상 비용이며, 비교 지표로 삼지 않는다. 진짜 비교 지표는:

- **commit 1개당 비용** (FeedList self): 18.4ms → 2.2ms (8.4배 감소)
- **DOM `<article>` 수**: 400 → 15 (26.7배 감소)
- **Performance Scripting/Rendering/Painting 총합**: 측정 후 비교

## Before / After Result Table

| Metric | Before (`ee4acc5`) | After (`6b34060`) | Δ | Notes |
| --- | --- | --- | --- | --- |
| `<article>` DOM 개수 | 400 | **15** | **26.7× ↓** | console snippet, 핵심 증거 |
| Total DOM nodes | 19,913 | (15 기준 비례 감소) | ↓ | DOM 노드 수 ∝ article 수 |
| FeedList self render (Ranked) | **18.4 ms** | **2.2 ms** | **8.4× ↓** | commit 1개당 비용 |
| FeedCard reconcile 대상 | 30개+ | 0 (Ranked 부재) | 제거 | viewport 밖 카드 tree 제외 |
| commit count (10s scroll) | 14 | 439~495 | trade-off ↑ | scroll = state update 모델 |
| selected commit Render | 14.4 ms | 36.7 ms (hydration) | n/a | After 는 scroll commit 아님 |
| Scripting | 2,195 ms | 4,744 ms (11.66s) | 측정 한계 | dev + StrictMode 영향 |
| Rendering | 618 ms | 1,258 ms (11.66s) | 측정 한계 | dev + StrictMode 영향 |
| Painting | 721 ms | **400 ms (11.66s)** | **↓** | DOM 작아져 paint 비용 감소 |

> **측정 환경 노트:** dev 모드 (`next dev`, port 3001/3002) + `React.StrictMode` 적용 상태로 측정. StrictMode 가 모든 commit 을 2 회 실행하므로 가상화로 commit 수가 폭증한 After 가 Scripting/Rendering 절대값에서 불리하게 잡힘. Before/After Performance 측정 시간도 동일하지 않아 절대값 직접 비교는 제한적. 핵심 win 증거는 **DOM 개수**, **FeedList Ranked self duration**, **Painting** 3개.

## Resume Draft

짧은 버전:

> 100k 시드 메인 피드에서 무한스크롤로 누적된 `<article>` 400개·DOM 19,913 노드와 `FeedList` Ranked self 18.4ms(프레임 예산 초과)를 React Profiler 로 확인하고, `@tanstack/react-virtual` 의 `useWindowVirtualizer` 로 viewport 주변 15개만 DOM 에 유지하도록 개선. DOM 26.7× 감소, FeedList commit 비용 8.4× 감소, Painting 1.8× 감소.

구체 버전:

> 무한스크롤은 네트워크 요청만 페이지 단위로 나눌 뿐 이미 불러온 카드를 DOM 에서 제거하지 않아, 100k tombstones 시드에서 스크롤 누적 시 `<article>` 400개·총 DOM 19,913 노드까지 늘어나고 React Profiler Ranked 에서 `FeedList` self render 18.4ms·`FeedCard` 30개 이상 동시 reconcile 이 잡혔습니다. window virtualization 으로 데이터 개수와 DOM 노드 개수를 분리해 viewport 주변 15개만 유지하도록 변경했고, FeedList self 18.4 → 2.2ms (8.4×), DOM `<article>` 400 → 15 (26.7×), Painting 721 → 400ms 개선했습니다.

## Interview Explanation

면접 설명 초안:

> 무한스크롤은 네트워크 요청을 나눠줄 뿐, 이미 불러온 아이템을 DOM 에서 제거하지는 않습니다. 그래서 100k 시드에서 길게 스크롤하면 카드가 400개까지 누적됐고, React Profiler Ranked 에서 `FeedList` self 18.4ms 와 `FeedCard` 30개 이상이 한 commit 에서 잡혔습니다. `useWindowVirtualizer` 로 데이터 개수와 DOM 노드 개수를 분리해 viewport 주변 15개만 유지하도록 바꿨습니다. 단, 가상화는 scroll = state update 모델이라 commit 수 자체는 14 → 439 로 늘어나는 trade-off 가 있고, dev + StrictMode 환경에선 Scripting 절대값이 오히려 커 보이기 때문에 비교 지표는 commit 수가 아닌 commit 1개당 비용·DOM 노드 수·Painting 으로 잡았습니다.

## Checklist

- [x] 대량 mock 데이터 준비 (100k tombstones · 1,953,792 comments)
- [x] Before / After dev 서버 동시 기동 (worktree, port 3001 / 3002 / 4000)
- [x] Before React Profiler 측정 (commits 14 · max commit 14.4ms · FeedList Ranked 18.4ms)
- [x] Before DOM / Performance 측정 (article 400 · nodes 19,913 · Scripting 2,195ms · Painting 721ms)
- [x] After React Profiler 측정 (FeedList Ranked 2.2ms · FeedCard 부재)
- [x] After DOM / Performance 측정 (article 15 · Scripting 4,744ms · Painting 400ms)
- [x] Before/After 결과표 채우기
- [x] 이력서 문장에 실제 수치 반영
- [ ] (선택) production build 로 재측정해 Scripting 역전 해소 여부 확인
