/**
 * k6 부하테스트 - 단일 상세 조회
 *
 * 타겟 API: GraphQL `tombstone(id)` + `relatedTombstones`
 *
 * 실행:
 *   k6 run loadtest/detail.js --summary-export=loadtest/results/before_detail.json
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/graphql';

export const options = {
  stages: [
    { duration: '20s', target: 30 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 100 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
};

const DETAIL_QUERY = `
  query Detail($id: String!) {
    tombstone(id: $id) {
      id title story burialStyle anonymousName
      respectCount commentCount avatarUrl
      location { country city }
    }
    relatedTombstones(tombstoneId: $id, limit: 5) {
      id title respectCount avatarUrl
    }
  }
`;

// setup(): 테스트 전 한 번만 실행. 여기서 id 목록 미리 받아옴.
export function setup() {
  const res = http.post(
    BASE_URL,
    JSON.stringify({
      query: `query { tombstones(first: 100) { edges { node { id } } } }`,
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  const body = JSON.parse(res.body);
  const ids = body.data.tombstones.edges.map((e) => e.node.id);
  if (ids.length === 0) throw new Error('No tombstones — run seed:loadtest');
  return { ids };
}

export default function (data) {
  const id = data.ids[Math.floor(Math.random() * data.ids.length)];

  const res = http.post(
    BASE_URL,
    JSON.stringify({ query: DETAIL_QUERY, variables: { id } }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'DetailQuery' },
    },
  );

  check(res, {
    'status 200': (r) => r.status === 200,
    'has tombstone': (r) => {
      try {
        return JSON.parse(r.body).data?.tombstone?.id === id;
      } catch {
        return false;
      }
    },
  });

  sleep(Math.random() * 1.5 + 0.5);
}
