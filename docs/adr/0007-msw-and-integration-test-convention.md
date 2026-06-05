# ADR 0007 — MSW 도입과 통합 테스트 컨벤션

- **Status**: Accepted
- **Date**: 2026-05-05
- **Stakeholders**: FE

## Context

`docs/testing-strategy.md` 가 "MSW 첫 도입 시점에 `src/mocks/` 컨벤션과 ADR 을 함께 합의" 라는 전제를 명시한 채 비어 있었다. `package.json` 에 `msw ^2.11.2` 가 설치되어 있으나 사용 0건. 동시에 안티패턴 §Anti-2(`useQuery` 결과를 컴포넌트 단에서 직접 mock) 를 차단할 인프라가 없어, 첫 통합 테스트가 추가될 때마다 임시 mock 이 산발적으로 늘어날 위험이 있었다.

graphcache 의 4분할(`keys` · `resolvers` · `optimistic` · `updates`) 은 ADR 0001 의 핵심 자산이지만, **컴포넌트 단에서 urql 을 mock 하는 순간 이 4분할이 통째로 검증 불능**이 된다 — optimistic 롤백·invalidate fan-out 이 실제로 동작하는지 확인할 길이 없다.

## Decision

`src/mocks/` 4종 파일 + `vitest.setup.ts` 글로벌 서버 부착 + 통합 테스트 helper 채택. 첫 도메인 = `tombstone`.

| # | 파일 | 역할 |
| --- | --- | --- |
| 1 | `src/mocks/server.ts` | `setupServer(...handlers)` 단일 인스턴스 export |
| 2 | `src/mocks/handlers/index.ts` | 도메인별 handler 배열 합집합 export |
| 3 | `src/mocks/test-utils.tsx` | `renderWithUrql(ui)` — production `UrqlClientProvider` 로 wrap |
| 4 | `src/mocks/README.md` | 컨벤션 4규칙 한 장 |

`vitest.setup.ts`:

```
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

## Rationale

### 왜 urql 자체를 mock 하지 않는가

- `useQuery`/`useMutation` 을 직접 mock 하면 Exchange 파이프라인(`graphcache → ssr → mapExchange → retry → fetch`) 전체가 우회된다. optimistic·invalidate 검증 불가 — ADR 0001 의 자산이 무력화된다.
- MSW 는 fetch 레이어에서 가로채므로 urql 은 production 과 동일한 코드 경로로 실행된다. 검증 가치가 가장 큰 graphcache 동작이 보존된다.

### 왜 글로벌 server 인가

- `beforeAll(server.listen)` 는 한 번만 실행 — 테스트 파일마다 setup 비용 0. 5도메인 미만에서 단일 server 로 충분.
- `afterEach(server.resetHandlers())` 가 default handler 로 복귀 — 개별 테스트의 `server.use(...)` override 가 다른 테스트에 새지 않는다.

### 왜 `onUnhandledRequest: 'warn'` 인가

- `'error'` 로 두면 jsdom 의 부수 fetch (`next/image` placeholder, 외부 리소스 등) 까지 false-fail 시킨다.
- `'warn'` 은 의도치 않은 네트워크 호출을 콘솔에 노출하되 테스트는 통과 — 로컬 개발자가 알아챌 수 있는 신호로 충분.

### 왜 첫 도메인이 tombstone 인가

- `docs/architecture.md §7` 의존 그래프에서 `tombstone` 은 outgoing 0 leaf — handler 를 추가해도 다른 도메인의 mock 에 ripple 없음.
- graphcache 의 `optimistic` 헌화·`updates` invalidation 이 가장 풍부한 도메인 — 통합 테스트의 검증 ROI 가 최대.
- `feed`/`map` 이 `tombstone` 의 GraphQL 타입에 의존하므로 (architecture §7), tombstone 핸들러가 안정되면 후속 도메인 핸들러는 이를 fixture 로 재사용 가능.

## Consequences

**좋아진 것**

- testing-strategy §Anti-2 가 인프라로 강제됨 — 컴포넌트 단 mock 의 유혹 차단.
- 새 통합 테스트 작성 시 `renderWithUrql` + `server.use(...)` 두 줄로 시작.
- handler 응답에 codegen 타입(`@/gql/graphql`) 을 강제하므로 스키마 drift 가 컴파일 실패로 즉시 노출 — `src/gql/graphql.ts` god file 의 부담을 검증 자산으로 전환.

**감수해야 하는 것**

- 도메인마다 handler 1회 추가 비용. tombstone 핸들러 작성 후 첫 통합 테스트까지 다음 step 에서 처리.
- MSW v2 의 `graphql.query/mutation` API 학습 곡선 — README 4규칙으로 진입 장벽 최소화.
- 글로벌 server 가 5도메인 초과해 무거워지면 setup 오버헤드 증가 — 재검토 트리거에 명시.

## 따라오는 규칙

- **handler 는 `src/mocks/handlers/<domain>.ts` 단위로 분리** — `handlers/index.ts` 에서 합친다.
- **handler 응답 타입은 `@/gql/graphql` 에서 import** — 스키마 drift 자동 노출.
- **컴포넌트 단에서 `useQuery`/`useMutation` 모킹 금지** — testing-strategy §Anti-2.
- **`UrqlClientProvider` / `graphcache.ts` 시그니처 변경 금지** — 통합 테스트가 production 클라이언트를 그대로 사용한다.
- **개별 테스트 override 는 `server.use(...)`** — `afterEach` 가 자동 복원.

## 재검토 트리거

- handler 가 5도메인 초과해 단일 `server.ts` 가 무거워짐 → 도메인별 server 분리 또는 lazy import 검토.
- urql 클라이언트 구조 변경(Exchange 파이프라인 재배치, `@urql/next` 메이저 업데이트) → `renderWithUrql` 시그니처 재검토.
- MSW v3 breaking 변경 → 컨벤션·setup 코드 재정렬.
- 통합 테스트의 false-fail 이 `onUnhandledRequest: 'warn'` 한계로 잦아짐 → 도메인별 strict 모드 도입 검토.

## Cross-refs

- 관련 ADR: 0001 (urql 채택 — graphcache 4분할의 자산).
- 진입점: `src/mocks/server.ts`, `src/mocks/test-utils.tsx`, `vitest.setup.ts`.
- 정책 문서: [`docs/testing-strategy.md`](../testing-strategy.md).
