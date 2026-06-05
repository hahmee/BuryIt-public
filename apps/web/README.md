# BuryIt Web

Next.js App Router 기반 BuryIt 프론트엔드입니다.

## 주요 구현

- GraphQL BFF route를 통한 HttpOnly cookie 인증 흐름
- urql + graphcache 기반 optimistic update
- Mapbox 지도, 클러스터링, bounds 기반 조회
- 묘비 생성 wizard, 피드, 댓글, 명예의 전당, 공유 카드
- MSW/mock backend 기반 로컬 개발 보조

## 실행

```bash
pnpm install
cp env.example.txt .env.local
pnpm dev
```

백엔드가 실행 중일 때 GraphQL 타입을 갱신합니다.

```bash
pnpm codegen
```

