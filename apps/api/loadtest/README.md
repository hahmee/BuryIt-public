# Loadtest - BuryIt Backend

k6 기반 부하테스트. `relatedTombstones` 추천 API의 `getUserPreferredTags` 병목을 측정하고 Redis 캐싱 전후를 비교합니다.

## 사전 준비

```bash
# 1. 대량 시드 (User 500 / Tombstone 2,000 / Respect 5,000)
pnpm seed:loadtest

# 2. 서버 기동
pnpm start:dev
```

## 실행

### Before 측정 (캐시 OFF)

```bash
mkdir -p loadtest/results
k6 run loadtest/feed.js   --summary-export=loadtest/results/before_feed.json
k6 run loadtest/detail.js --summary-export=loadtest/results/before_detail.json
k6 run loadtest/mixed.js  --summary-export=loadtest/results/before_mixed.json
```

### After 측정 (Redis 캐시 ON)

```bash
k6 run loadtest/feed.js   --summary-export=loadtest/results/after_feed.json
k6 run loadtest/detail.js --summary-export=loadtest/results/after_detail.json
k6 run loadtest/mixed.js  --summary-export=loadtest/results/after_mixed.json
```

## 시나리오 요약

| 파일 | 타겟 | 피크 VU | 지속 | 목적 |
|---|---|---|---|---|
| `feed.js` | `tombstones` query | 200 | 3분 | 비로그인 피드 기준선 |
| `detail.js` | `tombstone(id)` + `relatedTombstones` | 100 | 2분 10초 | 추천 API 포함 복합 쿼리 |
| `mixed.js` | feed 90% + detail 10% | 200 | 3분 | 실사용 패턴 |

## 환경변수

- `BASE_URL` — 기본 `http://localhost:3000/graphql`, 원격 테스트 시 오버라이드

## 지표 해석

k6 요약에서 확인할 것:

- `http_req_duration` — **p95**, p99 응답 시간 (핵심)
- `http_reqs` — 총 요청 수 / 초당 RPS
- `http_req_failed` — 실패율
- `iterations` — 완료된 시나리오 반복 수

TPS 계산: `http_reqs` ÷ 전체 실행 시간.
