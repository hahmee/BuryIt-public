# 성능 베이스라인 — 2026-05 (W1 측정)

> W1 측정 게이트 시작 전 스냅샷. W4 최적화 완료 후 이 표와 비교.

## 측정 환경

- 빌드: `NEXT_PUBLIC_SENTRY_DISABLED=true pnpm build` (2026-05-11)
- 번들 크기: Next.js 빌드 출력 — 실제 값
- Lighthouse (LCP/INP/CLS/TTFB): 배포 환경 미측정 — TBD

## 번들 크기 (실측, 2026-05-11)

| Route | 페이지 자체 | First Load JS | 비고 |
|-------|-----------|---------------|------|
| `/` | 174 B | 268 kB | SSR 헤비, shared 103 kB 포함 |
| `/map` | 1.66 kB | 105 kB | mapbox-gl ~400 kB dynamic 별도 |
| `/bury` | 169 B | 291 kB | |
| `/my-graveyard` | 21.8 kB | 210 kB | |
| `/hall-of-fame` | 5.67 kB | 179 kB | |
| `/sign-in` | 5.35 kB | 126 kB | |
| `/place` | 8.98 kB | 164 kB | |
| `/place/[slug]` | 12.5 kB | 233 kB | |
| `/bury/complete/[id]` | 23.6 kB | 184 kB | |
| `/settings` | 4.07 kB | 141 kB | |

**Shared JS (모든 라우트 공통):** 103 kB  
**Middleware:** 36.9 kB

> mapbox-gl (~400 kB), gsap (~300 kB): dynamic import — 위 표에 미포함.  
> W4 목표: mapbox/gsap dynamic 분리 → `/map` First Load 105 kB 유지, 초기 JS 전체 30% 감축.

## Lighthouse 목표 (W4 After)

| Route | LCP Before | LCP After | TBT Before | TBT After | JS Before | JS After |
|-------|-----------|-----------|-----------|-----------|----------|---------|
| `/` | TBD | < 2.5s | TBD | < 200ms | 268 kB | < 200 kB |
| `/map` | TBD | < 2.5s | TBD | < 200ms | 105 kB + dyn | < 150 kB |
| `/my-graveyard` | TBD | < 2.5s | TBD | < 200ms | 210 kB | < 160 kB |
| `/hall-of-fame` | TBD | < 2.5s | TBD | < 200ms | 179 kB | < 140 kB |
| `/bury` | TBD | < 2.5s | TBD | < 200ms | 291 kB | < 200 kB |

Lighthouse 측정 방법:
```bash
# 배포 환경 (buryit.space) 에서 측정
npx lighthouse https://buryit.space --output=json --output-path=./lighthouse-result.json
# 또는 Chrome DevTools → Lighthouse 탭
```

## 분석 메모

- 공유 청크 2개 (`1e008126`: 54.2 kB, `7292`: 45.8 kB)가 전체 shared 103 kB의 대부분 차지
- `/bury` 291 kB — 가장 무거운 라우트, gsap 의심
- `/map` 105 kB — mapbox dynamic load 로 SSR 번들은 작음 (의도된 구조)
- W4 우선 타깃: `/bury` 291 kB → shared chunk 최적화, gsap dynamic 전환
