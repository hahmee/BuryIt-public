/**
 * k6 부하테스트 - 피드 조회 (tombstones)
 *
 * 타겟 API: GraphQL `tombstones` query (익명 가능)
 * 목적: avatarUrl ResolveField N+1 병목 측정
 *
 * 실행:
 *   k6 run loadtest/feed.js --summary-export=loadtest/results/before_feed.json
 *   k6 run loadtest/feed.js --summary-export=loadtest/results/after_feed.json
 */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

// ────────────────────────────────────────────────────────────
// 시나리오 설정
// ────────────────────────────────────────────────────────────
export const options = {
  stages: [
    { duration: '30s', target: 50 }, // warm-up
    { duration: '1m', target: 200 }, // ramp-up
    { duration: '1m', target: 200 }, // sustain — 피크 측정 구간
    { duration: '30s', target: 0 }, // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1500'], // Before 기준: 통과, After 기준: 여유롭게
    http_req_failed: ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/graphql';

// avatarUrl 포함 — N+1 유발 필드
const FEED_QUERY = `
  query Feed($first: Int!) {
    tombstones(first: $first) {
      edges {
        node {
          id
          title
          story
          burialStyle
          anonymousName
          icon
          respectCount
          commentCount
          avatarUrl
          createdAt
          location {
            country
            city
          }
        }
      }
      pageInfo { hasNextPage endCursor }
      totalCount
    }
  }
`;

const feedDuration = new Trend('feed_duration_ms', true);

// ────────────────────────────────────────────────────────────
// VU 시나리오
// ────────────────────────────────────────────────────────────
export default function () {
  const payload = JSON.stringify({
    query: FEED_QUERY,
    variables: { first: 20 },
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'FeedQuery' },
  };

  const res = http.post(BASE_URL, payload, params);
  feedDuration.add(res.timings.duration);

  check(res, {
    'status 200': (r) => r.status === 200,
    'no GraphQL errors': (r) => {
      try {
        const body = JSON.parse(r.body);
        return !body.errors;
      } catch {
        return false;
      }
    },
    'has edges': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data?.tombstones?.edges?.length > 0;
      } catch {
        return false;
      }
    },
  });

  sleep(Math.random() * 1 + 0.5); // 0.5~1.5s 랜덤 슬립 (실제 사용자 패턴 모사)
}
