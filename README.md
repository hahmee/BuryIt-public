# BuryIt Public

묻고 싶은 무엇이든 묘비로 만드는 익명 소셜 플랫폼입니다.  
이 저장소는 포트폴리오 검토용으로 공개 가능한 범위만 남긴 BuryIt의 프론트엔드/백엔드 모노레포 스냅샷입니다.

![BuryIt demo](docs/assets/buryit-demo.gif)

**Live**: [buryit.space](https://buryit.space)

## 3가지 핵심 성과

- **대량 피드 성능 개선**: 100k mock tombstone 환경에서 FeedList window virtualization을 적용해 DOM `<article>` 수를 400개에서 15개로 줄이고, React Profiler 기준 FeedList self render를 18.4ms에서 2.2ms로 낮췄습니다.
- **추천 API 병목 개선**: k6 부하테스트로 `relatedTombstones`의 `getUserPreferredTags` 반복 조회 병목을 확인하고 Redis 10분 TTL 캐싱을 적용해 TPS를 207.87에서 272.89로 개선했습니다.
- **실서비스형 GraphQL 구조 설계**: Next.js BFF, HttpOnly cookie 인증, urql graphcache optimistic update, Mapbox bounds query, MSW 통합 테스트를 한 모노레포 안에서 연결했습니다.

## 핵심 기능

- **Bury Something**: 제목, 사연, 이미지, 해시태그, 위치, 묘비 스타일을 단계별로 입력해 익명 묘비를 생성합니다.
- **The Graveyard**: hot / fresh / random 정렬, 국가 필터, 해시태그 검색을 지원하는 묘비 피드입니다.
- **World Map**: Mapbox 기반 지도, 클러스터링, 주변 검색, 랜드마크 탐색을 제공합니다.
- **Pay Respects**: 좋아요 대신 꽃을 놓고 익명 댓글로 반응합니다.
- **Ascend**: 극복한 사연을 명예의 전당으로 올리고 회복 배지를 부여합니다.
- **AI Comfort Message**: 묻기 완료 후 카테고리에 맞춘 위로 메시지를 스트리밍합니다.
- **Similar Burials**: pgvector 기반 유사도 검색으로 비슷한 묘비를 추천합니다.
- **Share Card**: 인스타그램 스토리 비율의 공유 카드를 생성합니다.

## 기술 스택

- **Frontend**: Next.js App Router, React 19, TypeScript, urql, Zustand, Tailwind CSS, Mapbox GL
- **Backend**: NestJS, GraphQL, Prisma, PostgreSQL, pgvector, Redis, S3/R2 compatible storage
- **Quality**: Vitest, Jest, MSW, GraphQL Codegen, ESLint, Prettier
- **Observability**: Sentry, Vercel Analytics, Speed Insights

## 리뷰 포인트

면접이나 코드 리뷰에서 먼저 볼 만한 구현입니다.

- **GraphQL 인증 파이프라인**: HttpOnly cookie 기반 BFF, refresh 흐름, 401 session-expired 처리. [`docs/architecture.md`](docs/architecture.md)
- **지도 도메인 설계**: Mapbox native clustering, bounds 기반 query pause/resume, URL/store/cache 책임 분리. [`docs/map.md`](docs/map.md)
- **캐시와 optimistic UI**: urql graphcache 정책을 단일 파일에 모으고 컴포넌트 직접 캐시 조작을 금지. [`docs/adr/0001-urql-over-apollo.md`](docs/adr/0001-urql-over-apollo.md)
- **성능 개선 사례**: FeedList virtualization, Redis 캐싱, k6/Profiler 측정 결과. [`docs/perf/feedlist-virtualization-plan.md`](docs/perf/feedlist-virtualization-plan.md), [`apps/api/loadtest/RESULTS.md`](apps/api/loadtest/RESULTS.md)
- **테스트 전략**: MSW로 urql production client를 살린 통합 테스트 컨벤션. [`docs/testing-strategy.md`](docs/testing-strategy.md)

## 구조

```text
BuryIt-public/
├── apps/
│   ├── web/        # Next.js frontend
│   └── api/        # NestJS GraphQL API
├── docs/           # 공개 가능한 설계/운영 문서
├── package.json    # monorepo helper scripts
└── pnpm-workspace.yaml
```

## 실행

```bash
pnpm install

# Frontend
cp apps/web/env.example.txt apps/web/.env.local
pnpm web:dev

# Backend
cp apps/api/.env.example apps/api/.env
pnpm api:dev
```

GraphQL 타입을 갱신하려면 백엔드 실행 후 아래 명령을 사용합니다.

```bash
pnpm web:codegen
```

## 문서

- [PRD](docs/prd.md)
- [아키텍처](docs/architecture.md)
- [상태 관리](docs/state-management.md)
- [지도 기능](docs/map.md)
- [테스트 전략](docs/testing-strategy.md)
- [배포](docs/deployment.md)
- [UI 가이드](docs/ui_guide.md)
- [ADR 0001 — urql 선택](docs/adr/0001-urql-over-apollo.md)
- [ADR 0007 — MSW 통합 테스트 컨벤션](docs/adr/0007-msw-and-integration-test-convention.md)
- [성능 베이스라인](docs/perf/baseline-2026-05.md)
- [FeedList virtualization 성능 계획](docs/perf/feedlist-virtualization-plan.md)

## 개발 방식

이 저장소는 제품 코드와 공개 가능한 설계 문서에 집중합니다. AI-assisted 개발 워크플로, 에이전트 평가, 자동화 실험은 별도 저장소인 [ai-native-dev-orchestration](https://github.com/hahmee/ai-native-dev-orchestration)에 정리했습니다.

## 공개 범위

이 저장소에는 실제 운영 비밀값, 로컬 자동화 설정, 빌드 산출물, 의존성 폴더, 개인 메모, 비공개 평가 자료를 포함하지 않습니다.  
`.env`, `.env.local`, `.env.prod`, 로컬 자동화 설정, 개인 메모, `node_modules`, `.next`, `dist` 등은 공개 대상에서 제외했습니다.
