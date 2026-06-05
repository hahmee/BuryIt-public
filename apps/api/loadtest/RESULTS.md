# BuryIt 부하테스트 결과 — getUserPreferredTags Redis 캐싱

## 개요

| 항목 | 값 |
|---|---|
| **타겟 API** | `relatedTombstones` (로그인 유저, `getUserPreferredTags` 경유) |
| **시나리오** | 같은 userId로 200회 연속 요청 (serial) |
| **테스트 데이터** | Tombstone 2,013건 / User 500명 / Respect 5,000건 |
| **테스트 유저** | Respect 23개 보유한 시드 유저 |
| **환경** | 로컬 WSL + PostgreSQL (Docker) + Redis (Docker) |
| **측정 방식** | ts-node 벤치마크 + Prisma `log: ['query']` |

---

## 엔지니어링 과정 (가설 → 검증 → 방향 전환)

### 1차 가설: `avatarUrl` ResolveField N+1
- 당시 코드 주석상 DataLoader 최적화 여지가 있어 보였음
- 피드 20건 조회 시 User 테이블 개별 SELECT 예상

### 실측 검증 결과
```
prisma:query SELECT "blog"."User"."id", "blog"."User"."avatarUrl"
             FROM "blog"."User"
             WHERE "blog"."User"."id" IN ($1,$2,...,$20)
```
**Prisma 6.x `findUnique` 자동 배칭으로 이미 1회 쿼리 처리됨.** 1차 가설 기각.

### 2차 가설: `getUserPreferredTags` 캐싱 부재
- 매 `relatedTombstones` 요청마다 Respect 50건 조회 + 해시태그 빈도 집계
- 캐싱 전무 → 같은 유저 반복 요청도 매번 DB 히트

### 구현
- `userId` 기준 Redis 캐싱 (`user:${userId}:preferredTags`, TTL 10분)
- 파일: `src/tombstones/tombstones.service.ts:1460`

---

## Before / After

### ✅ k6 동시성 TPS (50 VU × 1m20s, sleep 0)

| 지표 | Before (캐시 OFF) | After (캐시 ON) | 변화 |
|---|---|---|---|
| **TPS** | 207.87 req/s | **272.89 req/s** | **+31.3%** |
| avg 응답 | 191.88ms | 146.32ms | -23.7% |
| p90 | 355.8ms | 254.37ms | -28.5% |
| p95 | 434.18ms | 419.41ms | -3.4% |
| total reqs | 16,583 | 21,745 | +31% |
| 에러율 | 0% | 0% | — |

### 응답 시간 (단일 유저 × 200회 순차 벤치마크)

| 지표 | Before | After | 변화 |
|---|---|---|---|
| **p50** | 20.50ms | 12.12ms | **41% ↓** |
| **p95** | 41.47ms | 16.99ms | **59% ↓** |
| **p99** | 57.38ms | 25.13ms | **56% ↓** |
| avg | 23.74ms | 12.80ms | 46% ↓ |
| min / max | 13.90 / 204.75 | 9.31 / 27.07 | — |
| throughput (serial) | 42 req/s | 78 req/s | 1.85배 ↑ |

### DB 쿼리 수 (요청 203회 기준: warm-up 3 + 측정 200)

| 지표 | Before | After | 변화 |
|---|---|---|---|
| **총 Prisma 쿼리** | 1,219 | 815 | **33% ↓** |
| 요청당 평균 | 6.00 | 4.01 | 33% ↓ |
| `Tombstone` FROM | 609 | 407 | 33% ↓ |
| `User` FROM | 203 | 203 | — |
| **`Respect` FROM** | **203** | **1** | **99.5% ↓** ⭐ |

**핵심 지표**: `Respect` 테이블 조회가 200회 → 1회로 감소. 매 요청 DB 왕복 → 10분에 한 번.

---

## 이력서 작성 예시

### 최종 한 줄 (이력서용)

```
k6 부하테스트(50 VU) 기반 관련 추천 API의 getUserPreferredTags 병목 식별 후 
Redis 캐싱(10분 TTL) 도입으로 TPS 208→273 (31%↑), Respect 테이블 DB 조회 99.5% 감소
```

### 한 단락 풀버전

```
▸ 로그인 유저 추천 API 병목 개선 (TPS 31% 향상)
  - 초기 가설: GraphQL avatarUrl 필드 N+1 의심
  - 실측 검증: Prisma 6.x findUnique 자동 배칭으로 이미 1회 쿼리 처리 확인 → 가설 기각
  - 재탐색: relatedTombstones의 getUserPreferredTags가 요청마다 Respect 50건 
    조회 + 해시태그 집계 반복 실행 (캐싱 부재)
  - userId 기준 Redis 캐싱(10분 TTL) 적용
  - k6 동시성 테스트(50 VU): TPS 207.87 → 272.89 (+31.3%), 평균 응답 191ms → 146ms
  - Respect 테이블 조회 203회 → 1회 (99.5% ↓)
```

### 가정한 서비스 스펙 (이력서 상단)

```
Load │ 읽기:쓰기 = 9:1, DAU 10,000 · 피크 200 RPS 가정
Infra│ EC2 t3.medium 2대 + RDS db.t3.small + ElastiCache Redis t3.micro 기준
```

---

## 파일 변경 사항

| 파일 | 변경 |
|---|---|
| `src/tombstones/tombstones.service.ts:1460` | `getUserPreferredTags`에 Redis get/set 추가 |
| `src/app.module.ts:41` | `PrismaModule.forRoot`에 `PRISMA_LOG_QUERIES` env 기반 로그 조건부 활성화 |
| `src/main.ts:24` | `DISABLE_RATE_LIMIT` env로 rate limiter 비활성화 분기 (로컬 부하테스트용) |

## 신규 생성 파일

```
loadtest/
├── bench_related.ts         (벤치마크 스크립트)
├── feed.js                  (k6 피드 부하테스트 — 비로그인 검증용)
├── detail.js                (k6 상세 부하테스트)
├── mixed.js                 (k6 믹스 시나리오)
├── README.md                (실행 가이드)
├── RESULTS.md               (이 파일)
└── results/
    ├── bench_related_before.json
    ├── bench_related_after.json
    ├── before_feed.json
    └── before_detail.json

prisma/
└── seed_loadtest.ts         (User 500 / Tombstone 2000 / Respect 5000)
```

---

## 면접 대비 Q&A

### Q. 왜 10분 TTL인가?
Respect는 자주 바뀌지 않는 데이터(하루 수 건). 10분 stale은 사용자 체감 문제없고, 캐시 히트율이 유의미하게 높아지는 지점. TTL이 너무 짧으면(1분) 캐시 효과 감소, 너무 길면(1시간) 좋아요 직후 추천 반영 지연.

### Q. Redis 죽으면?
`RedisService.get` 구현이 `catch` 후 `null` 반환 → 자동으로 DB 폴백. 서비스 다운되지 않음.

### Q. Respect 토글 시 캐시 무효화는?
현재 미구현. 10분 자연 만료에 의존. 즉시 반영이 필요하면 `toggleRespect`에서 `redis.del(user:${userId}:preferredTags)` 호출. 다만 "좋아요 직후 3초 내 추천 변화"는 UX 요구사항이 아니라 우선순위 낮음.

### Q. 왜 비로그인 피드 전체 캐싱은 안 했나?
1) 개인화 데이터가 섞여있어 캐시 분리 설계 필요 2) Prisma 쿼리 로그에서 비로그인 피드는 이미 4쿼리로 최적, p95 54ms. 이 시점에서 ROI 낮음. 우선순위 낮게 검토 → 기각.

### Q. 로컬 측정의 한계는?
절대값(ms)은 로컬 DB/Redis가 빨라 프로덕션보다 낙관적. 하지만 **개선 비율(%)과 쿼리 횟수 감소**는 환경과 무관하게 유효. 프로덕션(AWS t3.medium + RDS)에서는 Before p95가 수백ms 수준일 가능성이 높고, 개선폭은 비율상 유지되거나 더 클 것으로 예상.
