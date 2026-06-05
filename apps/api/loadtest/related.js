/**
 * k6 부하테스트 - 로그인 유저 관련 추천 API (TPS 측정)
 *
 * 타겟: `relatedTombstones` (GqlOptionalAuthGuard, 로그인 시 getUserPreferredTags 실행)
 * 목적: Redis 캐싱 Before/After의 동시성 TPS 비교
 *
 * 실행 (BASE_URL 생략 시 localhost:3000):
 *   TOKEN=xxx TOMBSTONE_ID=yyy k6 run loadtest/related.js \
 *     --summary-export=loadtest/results/related_before.json
 *
 * Env:
 *   TOKEN          (필수) JWT access token
 *   TOMBSTONE_ID   (필수) 임의 tombstone id
 *   BASE_URL       기본 http://localhost:3000/graphql
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/graphql';
const TOKEN = __ENV.TOKEN;
const TOMBSTONE_ID = __ENV.TOMBSTONE_ID;

if (!TOKEN || !TOMBSTONE_ID) {
  throw new Error('TOKEN and TOMBSTONE_ID env required');
}

export const options = {
  stages: [
    { duration: '10s', target: 30 },  // warm-up (캐시 예열)
    { duration: '20s', target: 50 },  // ramp-up
    { duration: '40s', target: 50 },  // sustain — 여기서 TPS 측정
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.05'],
  },
};

const QUERY = `
  query Related($id: String!) {
    relatedTombstones(tombstoneId: $id, limit: 5) {
      id
      title
      respectCount
      avatarUrl
    }
  }
`;

export default function () {
  const payload = JSON.stringify({
    query: QUERY,
    variables: { id: TOMBSTONE_ID },
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TOKEN}`,
    },
    tags: { name: 'RelatedQuery' },
  };

  const res = http.post(BASE_URL, payload, params);

  check(res, {
    'status 200': (r) => r.status === 200,
    'no GraphQL errors': (r) => {
      try {
        return !JSON.parse(r.body).errors;
      } catch {
        return false;
      }
    },
  });

  // sleep 없음 — 서버 포화 상태에서 TPS 상한 측정
}
