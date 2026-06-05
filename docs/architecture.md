# 아키텍처

> 공개 스냅샷 기준 아키텍처 메모. 별도 표기가 없는 프론트엔드 경로는 `apps/web/` 기준이다.

## 1. 시스템 한 장

```mermaid
graph TB
    subgraph Browser["Browser — React 19 + Next 15"]
        MW["middleware.ts<br/>refresh 쿠키 가드"]
        UCP["UrqlClientProvider"]
        EX["Exchange: useQuery → graphcache → ssr<br/>→ map(401) → retry → fetch + subscriptionExchange"]
        GQL[/"src/gql/ codegen 산출물 — 편집 금지"/]:::forbidden
        UCP --> EX
    end
    subgraph Server["Server — RSC · Route Handler"]
        BFF["app/api/graphql (BFF)"]
        APIAUTH["app/api/auth — ensure-session/sign-in/up/refresh"]
        SC["src/lib/urql/serverClient.ts<br/>cookies() 메모이제이션 · BFF 우회"]
    end
    BE[("백엔드 GraphQL")]
    MW -->|"refresh 있음"| APIAUTH
    MW -.->|"비로그인+보호경로"| SignIn(("/sign-in"))
    EX -->|브라우저| BFF --> BE
    SC -->|INTERNAL_GRAPHQL_URL| BE
    EX -.->|"401/SESSION_EXPIRED"| SignIn
    classDef forbidden fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
```

- middleware 보호 경로: `/workspace`, `/mypage`, `/bury/edit`, `/bury/complete`. 비로그인 + refresh 없음 → `/sign-in`. refresh 있음 → `/api/auth/ensure-session?return=<원래경로>`.
- `serverClient.getAuthenticatedClient` 는 RSC 안에서 `cookies()` 받아 요청 단위 메모이제이션. 서버→서버는 `INTERNAL_GRAPHQL_URL || BACKEND_URL` 로 BFF 우회.
- 관측: `instrumentation.{ts,client.ts}` + `sentry.{client,server,edge}.config.ts` (tunnelRoute=`/monitoring` 애드블록 우회). 활성 조건 §5.

## 2. App Router 그룹

URL 영향 X — 레이아웃·인증·SEO 정책 분리용.

| 그룹 | 용도 | 특징 |
| --- | --- | --- |
| `(auth)` | sign-in / sign-up | 비로그인 전용 |
| `(main)` | bury · grave · my-graveyard · settings · hall-of-fame | parallel route `@sidebar` 슬롯 |
| `(public)` | place · privacy · terms | SEO 노출, 인증 X |
| `(standalone)` | bury · map | shell 없음 |

`(main)` 의 `@sidebar` 는 `layout.tsx` 가 `{children, sidebar}` 동시 렌더 — 본문/사이드바 독립 navigation·loading.

## 3. GraphQL 데이터 흐름

`features/<도메인>/api/queries.ts` → `pnpm codegen` → `src/gql/graphql.ts` (god file 6033줄, 편집 금지) → features 의 `useQuery`/`useMutation`/`useSubscription` → 브라우저는 `/api/graphql` BFF, RSC 는 `INTERNAL_GRAPHQL_URL` 직행 → 백엔드. graphcache 정책 (`src/lib/urql/graphcache.ts` 단일 소스): `keys` (id 없는 타입 정규화 제외) · `resolvers.Query.tombstone` (id 캐시 hit 시 네트워크 생략) · `optimistic` (헌화 등 즉시 UI, 실패 시 롤백) · `updates` (뮤테이션 후 invalidate). 새 mutation optimistic 은 `optimistic` 블록을 늘릴 것 — **반드시** 컴포넌트에서 직접 캐시 조작 금지(graphcache 단일 소스 깨짐).

## 4. 인증 흐름 (3 시나리오)

| # | 트리거 | 처리 |
| --- | --- | --- |
| 1 | 비로그인 + refresh 쿠키, 보호 경로 | middleware → `/api/auth/ensure-session?return=<경로>` → 백엔드 refresh → access 쿠키 set → 원래 경로 redirect |
| 2 | SPA 동작 중 401/SESSION_EXPIRED | mapExchange 감지 → `window.dispatchEvent('session-expired')` → `UrqlClientProvider` 리스너 → `router.replace('/sign-in')` |
| 3 | `Me` 쿼리 401 (비로그인 정상) | OperationName='Me' 통과 → null 반환, 리다이렉트 X |

쿠키 이름은 `src/lib/constants/cookieNames.ts` `COOKIE_NAMES` 단일 소스.

## 5. 환경 변수

| 변수 | 용도 | 사용처 |
| --- | --- | --- |
| `NEXT_PUBLIC_GRAPHQL_URL` | 브라우저 → BFF/백엔드 | UrqlClientProvider |
| `NEXT_PUBLIC_WS_URL` | GraphQL 구독 ws | subscriptionExchange |
| `NEXT_PUBLIC_APP_URL` | RSC → 자기 자신(BFF) base | getAuthenticatedClient |
| `INTERNAL_GRAPHQL_URL` (or `BACKEND_URL`) | 서버→서버 직행 (BFF 우회) | makeServerClient |
| `CODEGEN_SCHEMA_URL` | codegen schema fetch | codegen.ts |
| `NEXT_PUBLIC_SENTRY_*` | Sentry org/project 활성화 | next.config.ts |

기본값은 `env.example.txt`. **주의:** 미설정 시 `localhost:3000` 폴백 — 프로덕션은 명시 필수(폴백이 묻혀 사고 원인이 된다).

## 6. 자주 쓰는 명령

```bash
pnpm codegen / codegen:watch        # GraphQL 문서 → src/gql/
pnpm dev                            # localhost:3001
pnpm mock:be                        # BFF 우회 로컬 백엔드 (FE 단독 작업)
```

## 7. features 의존 그래프 (cross-module ripple)

도메인 11개 실측 import. 엣지 가중치 = caller 가 callee 를 import 하는 파일 수.

```
map → feed(16)·burial(11)·tombstone(4)·place(1)  [hub]    feed → tombstone(8)·burial(2)·map(1)  [hub]
place → feed(3)   explore → burial(2)·feed(1)   graveyard → burial(1)
auth · ascension · hall-of-fame · settings : 엣지 0 (분리)
```

- `map` / `feed` / `burial` 삼각형이 가장 단단. `tombstone` 은 outgoing 0 leaf — GraphQL 타입 깨면 `feed`/`map` 양쪽 깨짐.
- `auth` / `ascension` / `hall-of-fame` / `settings` 는 변경 ripple 거의 없음.
- 횡단 모듈(`@/components` · `@/lib` · `@/gql` · `@/hooks` · `@/stores`) 은 그래프 생략. 새 도메인/엣지 변경 전 [`docs/adr/`](./adr/) "왜 features/" + [`docs/state-management.md`](./state-management.md) 결정 트리 검토.

## 8. Cross-refs

- ADR — [`docs/adr/`](./adr/) · 지도 — [`docs/map.md`](./map.md) · 상태 — [`docs/state-management.md`](./state-management.md) · 테스트 — [`docs/testing-strategy.md`](./testing-strategy.md) · 배포 — [`docs/deployment.md`](./deployment.md)
