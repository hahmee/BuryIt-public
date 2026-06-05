# 배포 / 환경 변수

> 공개 스냅샷 기준 배포/환경 변수 메모. 실제 운영 비밀값은 포함하지 않는다.

실제 배포 환경에서는 Vercel/Node 호스팅, PostgreSQL, Redis, S3/R2 compatible storage, OAuth provider, Sentry 값을 환경별 secret store에 분리한다.

## 환경 변수 매트릭스

> 출처: [`docs/architecture.md` §5](./architecture.md), `apps/web/env.example.txt`, `next.config.ts`, Sentry 설정.

### GraphQL / 데이터

| 변수 | 용도 | dev | preview | production |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_GRAPHQL_URL` | 브라우저 → BFF 또는 백엔드 직접 | 필수 | 필수 | 필수 |
| `NEXT_PUBLIC_WS_URL` | GraphQL 구독 ws URL | 필수 | 필수 | 필수 |
| `NEXT_PUBLIC_APP_URL` | RSC → 자기 자신(BFF) base URL | 선택 (`localhost:3001` 폴백) | 필수 | 필수 |
| `INTERNAL_GRAPHQL_URL` | 서버→서버 직행 (BFF 우회) | 선택 | 권장 | 권장 |
| `BACKEND_URL` | `INTERNAL_GRAPHQL_URL` fallback | 선택 | 선택 | 선택 |
| `CODEGEN_SCHEMA_URL` | codegen schema fetch | 필수 (개발 시) | 미사용 | 미사용 |

### Sentry / 관측

| 변수 | 용도 | dev | preview | production |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN | 비움 | 선택 | 필수 |
| `NEXT_PUBLIC_SENTRY_ORG` | source map org | 비움 | 선택 | 필수 |
| `NEXT_PUBLIC_SENTRY_PROJECT` | source map project | 비움 | 선택 | 필수 |
| `SENTRY_AUTH_TOKEN` | source map 업로드 (CI 시크릿) | - | 선택 | 필수 |
| `NEXT_PUBLIC_SENTRY_DISABLED` | `"true"` 면 빌드 자체 비활성 | `"true"` 권장 | `"false"` | `"false"` |

`next.config.ts`: `NEXT_PUBLIC_SENTRY_DISABLED` 가 truthy 가 아닐 때만 `withSentryConfig` 적용. `tunnelRoute=/monitoring` 으로 애드블록 우회.

### 호스팅 / 외부 자원

| 변수 / 호스트 | 용도 |
| --- | --- |
| `ANALYZE=true` | `@next/bundle-analyzer` 활성 (로컬) |
| `@vercel/analytics`·`speed-insights` | Vercel 한정 자동 수집 — 다른 호스팅이면 별도 처리 |
| `*.r2.dev` | Cloudflare R2 (사용자 업로드) |
| `*.cloudinary.com` | Cloudinary CDN |
| `images.unsplash.com`, `api.slingacademy.com` | 샘플/플레이스홀더 |

R2 자격은 BFF/백엔드 책임이며 FE 환경 변수에 두지 않는다.

## BFF vs INTERNAL

브라우저 → `NEXT_PUBLIC_GRAPHQL_URL` → `app/api/graphql` (BFF, 같은 도메인 쿠키) → 백엔드. 서버(RSC/Route Handler) → `INTERNAL_GRAPHQL_URL || BACKEND_URL` → 백엔드 직행 (BFF 우회). production 에서는 두 경로 분리 시 인증 쿠키 경계 + 사설망 경계 동시 확보. dev 는 동일 호스트로 충분.

## Sentry 활성화 조건

`NEXT_PUBLIC_SENTRY_DISABLED` 미설정/`"false"` + DSN 존재 → 활성. 활성 시 클라이언트 에러는 `/monitoring` 터널을 거쳐 Sentry 도달. source map 업로드는 CI 한정 (`SENTRY_AUTH_TOKEN` 필요, `silent: !process.env.CI`).

## 로컬 mock 백엔드

`pnpm --dir apps/web mock:be` (`mock-be/`, Express + GraphQL). FE 단독 작업 시 `NEXT_PUBLIC_GRAPHQL_URL` 과 `INTERNAL_GRAPHQL_URL` 을 동시에 mock 포트로. 인증·구독 시나리오는 mock 범위 외.

## 배포 체크리스트

1. 매트릭스의 "필수" 항목 채움
2. `pnpm --dir apps/web lint:strict` (`--max-warnings=0`) 통과
3. `pnpm web:test` 통과
4. `pnpm web:build` / `pnpm api:build` 통과
5. `/monitoring` 터널이 광고 차단기 뒤에서 동작 확인 (production)
6. 호스팅별 redirect URL, CORS, cookie domain 설정 확인

배포 직전 핵심 검증:

```bash
pnpm --dir apps/web lint:strict
pnpm web:test
pnpm web:build
pnpm api:build
```
