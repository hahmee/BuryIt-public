# MSW 컨벤션

> 통합 테스트의 네트워크 레이어만 가짜화. urql/graphcache 는 실제 그대로 살린다.
> 도입 결정·재검토 트리거는 [ADR 0007](../../docs/adr/0007-msw-and-integration-test-convention.md).

## 4가지 규칙

1. **handler 는 도메인별 분리** — `handlers/<domain>.ts` 단위. `handlers/index.ts` 가 합집합 export.
2. **codegen 타입 강제** — handler 응답은 `@/gql/graphql` 의 타입을 import 해 사용. 스키마 drift 시 컴파일 실패로 노출.
3. **urql 자체는 모킹 금지** — `useQuery`/`useMutation` 결과를 직접 mock 하면 graphcache·optimistic 검증이 무효화된다 (testing-strategy §Anti-2).
4. **글로벌 server** — `vitest.setup.ts` 가 `beforeAll/afterEach/afterAll` 로 부착. 개별 테스트는 `server.use(...)` 로 핸들러 오버라이드.

## 파일

| 파일 | 역할 |
| --- | --- |
| `server.ts` | `setupServer(...handlers)` 인스턴스 export. vitest setup 에서 import. |
| `handlers/index.ts` | 도메인 handler 합집합. 도메인 추가 시 spread 로 결합. |
| `test-utils.tsx` | `renderWithUrql(ui)` — 실제 `UrqlClientProvider` 로 wrap 해 graphcache 살림. |
