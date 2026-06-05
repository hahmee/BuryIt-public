# ADR 0001 — Apollo Client 가 아닌 urql 사용

- **Status**: Accepted
- **Date**: 2026-04-30 (기록 시점 — 실제 도입은 그 이전)
- **Stakeholders**: FE

## Context

GraphQL client 후보가 셋이었다.

1. **Apollo Client** — 가장 널리 알려짐, 풍부한 DevTools, 그러나 번들 크고 Next.js 15 App Router 통합이 무겁다.
2. **TanStack Query + graphql-request** — 가벼움. 그러나 정규화 캐시·구독·SSR exchange를 직접 만들어야 함.
3. **urql** — 작고 모듈러. Exchange 파이프라인으로 동작이 명시적이며, `@urql/next`가 App Router용 RSC dehydrate/hydrate 를 자동 처리.

요구사항:

- App Router (RSC + 클라이언트 컴포넌트) 양쪽에서 데이터 사용
- 정규화 캐시로 헌화/댓글 등 fan-out 갱신
- GraphQL Subscription (실시간 묘비 등장)
- 낙관적 업데이트로 즉각 UI 반응
- 번들 크기 민감 (모바일 사용자 다수)

## Decision

**urql + `@urql/next` + `@urql/exchange-graphcache` + `graphql-ws`** 채택.

핵심 구성 (`src/lib/UrqlClientProvider.tsx`, `src/lib/urql/`):

- 정규화 캐시는 `cacheExchange`(graphcache)
- SSR ↔ CSR hydrate 는 `ssrExchange` 와 `@urql/next/rsc` 의 `registerUrql`
- 401 / SESSION_EXPIRED 자동 처리는 `mapExchange` (단, `Me` 쿼리는 통과)
- 네트워크 재시도는 `retryExchange` (401 제외)
- 구독은 `subscriptionExchange` + graphql-ws

## Rationale

- **번들 크기**: urql core ~10KB, Apollo ~40KB+ (gzipped 기준). BuryIt 의 모바일 비중을 고려.
- **명시성**: Exchange 파이프라인이 함수 배열이라 동작 순서·삽입 지점이 코드로 보임. Apollo Link 와 비슷하지만 더 단순.
- **App Router 통합**: `@urql/next` 가 RSC dehydrate/hydrate 를 `registerUrql` 한 줄로 해결. Apollo는 Next 15 RSC와 별도 어댑터 필요.
- **정규화 캐시 제어**: `keys` / `resolvers` / `updates` / `optimistic` 4분할이 의도가 분명.

## Consequences

**좋아진 것**

- exchange 파이프라인이 단일 파일 (UrqlClientProvider.tsx) 에 직선적으로 보여 onboarding 빠름.
- `@urql/next/rsc` 덕분에 RSC에서 `getClient()` 한 줄로 SSR 데이터 주입.
- 낙관적 업데이트가 graphcache 의 `optimistic` 블록에 모이므로 컴포넌트 코드에서 캐시 조작 불필요.

**감수해야 하는 것**

- **graphcache 의 `keys` / `resolvers` / `updates` 를 사람이 직접 관리.** id 없는 타입을 빠뜨리면 캐시가 깨짐 — `Location`, `PageInfo` 가 그래서 `() => null`. 새 타입 추가 시 graphcache.ts 갱신 의무.
- **`src/gql/graphql.ts` 가 6033줄 god file**. graphql-codegen 의 `client` preset 산출물. 직접 편집 금지, 분할 불가. linguist-generated 마킹 권장.
- DevTools 기능이 Apollo 대비 적음 — `@urql/devtools` 사용 (개발 환경에서만 활성).
- Subscription 끊김 처리는 graphql-ws 옵션(`retryAttempts`, `shouldRetry`)에 의존 — wsClient 설정이 단일 source of truth.

## 따라오는 규칙

- **GraphQL 문서 작성 → `pnpm codegen` → `src/gql/` 사용**. `src/gql/` 직접 수정 금지.
- **반드시** 컴포넌트에서 캐시 조작 금지. `src/lib/urql/graphcache.ts` 의 4개 블록(keys / resolvers / updates / optimistic) 으로만 표현 — 단일 소스가 깨지면 optimistic 롤백·invalidate 가 동시에 어긋난다.
- **새 enum 매핑은 codegen.ts 의 `scalars`** 에 추가.
- 인증이 필요한 RSC 호출은 `getAuthenticatedClient()` 사용 — `getClient()` 는 비인증 전용.

## 재검토 트리거

다음 중 하나라도 발생하면 본 ADR 재검토:

- urql 메이저 업데이트로 Exchange API breaking 변경
- `src/gql/graphql.ts` 가 IDE 메모리 한계 (~30K줄) 도달
- TanStack Query + graphql-request 조합이 graphcache 와 동급의 정규화 솔루션을 표준화
