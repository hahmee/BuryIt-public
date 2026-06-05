# 테스트 전략

> 공개 스냅샷 기준 테스트 전략. 어디까지/무엇을/어떻게 테스트할지 합의를 한 곳에 모은다.

## 현재 상태 (사실)

- `vitest.config.ts`: jsdom + globals, `src/**/*.{test,spec}.{ts,tsx}`
- coverage exclude: `src/**/*.d.ts`, `src/gql/**`, `src/components/ui/**`
- 설치된 도구: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `msw`
- **Playwright는 설치되어 있지 않음** — E2E는 별도 도입 결정 필요
- **MSW 도입 완료** — `src/mocks/` 컨벤션 + `vitest.setup.ts` 글로벌 server 부착 ([ADR 0007](./adr/0007-msw-and-integration-test-convention.md))

자주 쓰는 명령:

```bash
pnpm web:test                         # frontend test run
pnpm --dir apps/web test              # watch 모드 (개발 중)
pnpm --dir apps/web test:coverage     # 커버리지 리포트
pnpm --dir apps/web test src/features/<name>   # 특정 모듈만
```

## 레이어별 테스트 책임

| 레이어 | 무엇을 테스트하는가 | 도구 | 필수 여부 |
| --- | --- | --- | --- |
| **utils / 순수 함수** (`src/lib/`, `src/features/*/utils/`) | 입력 → 출력, 경계값, 에러 분기 | vitest unit | **필수** |
| **zod schemas** (`src/features/*/schemas/`) | 유효한 입력 통과, 무효한 입력 거부 | vitest unit | **필수** |
| **커스텀 훅** (`src/features/*/hooks/`) | 상태 전이, 외부 의존성 모킹 | vitest + `renderHook` | **필수** |
| **zustand store actions** | action 호출 → 상태 변화 | vitest + `useXStore.getState()` | **필수** |
| **컴포넌트 (인터랙션 있는 것)** | 클릭/입력/조건부 렌더 | Testing Library | 핵심 경로만 |
| **GraphQL 통합** (urql query/mutation 포함) | 실제 쿼리 + 캐시 동작 | MSW 도입 후 vitest | 핵심 경로만 |
| **사용자 흐름** (회원가입 → 묻기 → 공유) | end-to-end | Playwright (미도입) | 별도 ADR 후 |

## TDD 강제 범위

RED → GREEN → REFACTOR 흐름은 **다음 영역에 한해 강제**:

- 새 utils / 헬퍼
- 새 zod schema
- 새 커스텀 훅
- 새 zustand store action
- 컴포넌트의 핵심 인터랙션 (버튼 클릭으로 상태 전이, 폼 제출 등)

다음 영역은 TDD 강제 대상이 아님 (사실상 비현실적):

- Mapbox 렌더 결과 (캔버스 + WebGL)
- Sentry / 관측 코드
- Next.js App Router 의 RSC fetch (별도 통합 테스트로 검증)
- shadcn `components/ui/` (이미 coverage 제외)

## 커버리지 목표

- 전체 라인 커버리지 **80% 이상** 목표
- `src/gql/`, `src/components/ui/`, `*.d.ts` 는 산출/외부 출처라 제외 (vitest.config.ts에 이미 반영)
- 신규 PR이 커버리지를 떨어뜨리면 추가 테스트 또는 명시적 사유 PR 본문에 기재

## 테스트 파일 위치 규칙

- **소스 옆 동거**: `useFoo.ts` ↔ `useFoo.test.ts` (현재 컨벤션, `__tests__` 디렉터리 분리하지 않음)
- 테스트만 모이는 폴더가 필요한 경우(픽스처·헬퍼)는 `src/features/<도메인>/__test__/` 또는 `src/lib/__test__/`

## MSW 컨벤션 (도입 완료 — ADR 0007)

- `src/mocks/server.ts` 가 `setupServer(...handlers)` 단일 인스턴스 export.
- `vitest.setup.ts` 가 `beforeAll(server.listen({ onUnhandledRequest: 'warn' }))` / `afterEach(server.resetHandlers())` / `afterAll(server.close())` 부착.
- 핸들러는 도메인별 분리: `src/mocks/handlers/<domain>.ts` (예: `burial.ts` · `tombstone.ts`). `src/mocks/handlers/index.ts` 가 합집합 export.
- 실제 GraphQL 스키마와 어긋나지 않도록 handler 응답 타입은 `@/gql/graphql` 에서 import.
- 통합 테스트는 `src/mocks/test-utils.tsx` 의 `renderWithUrql(ui)` 로 production `UrqlClientProvider` 를 그대로 쓴다 — graphcache·optimistic 동작 보존.

도입 결정·재검토 트리거: [ADR 0007](./adr/0007-msw-and-integration-test-convention.md).

## 안티패턴

> **주의:** 아래는 "테스트가 통과해도 의미 없다"의 전형 — 통과 자체가 거짓 신호가 되는 패턴이다.

1. **테스트를 위해 구현을 깨뜨리기** — 테스트가 잘못되었으면 테스트를 고친다. 단, "테스트가 통과하지 않으니 구현을 무력화하기"는 절대 금지.
2. **urql `useQuery` 결과를 직접 모킹** — 컴포넌트 단에서 urql을 모킹하면 graphcache·optimistic 동작이 검증되지 않음 ([architecture.md §3](./architecture.md) 의 캐시 파이프라인 참고). 통합 테스트는 MSW로 네트워크를 가짜화하고 urql 자체는 살려둔다.
3. **`act()` 경고 무시** — 무조건 해결. 비동기 상태 전이가 누락되었다는 신호.
4. **Mapbox/Canvas DOM을 jsdom에서 그대로 검증** — jsdom은 WebGL을 모름. 지도 렌더 결과는 unit test 범위 밖 ([map.md §8](./map.md) 함정 목록 참고).

## E2E 도입은 별도 ADR

Playwright 도입(언제·핵심 경로 정의·CI 연동)은 본 문서 범위 밖. 도입 시:

- `docs/adr/` 아래 ADR 추가 (도입 결정 시 번호 부여)
- `playwright.config.ts` + `e2e/` 디렉터리 컨벤션 명시
- CI 단계와 비용(소요 시간·flake 정책) 합의
