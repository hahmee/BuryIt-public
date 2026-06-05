/**
 * k6 부하테스트 - 실사용 패턴 믹스
 *
 * 트래픽 분포: 피드 90% : 상세 10%
 *
 * 실행:
 *   k6 run loadtest/mixed.js --summary-export=loadtest/results/before_mixed.json
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/graphql';

export const options = {
  scenarios: {
    mixed_traffic: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 50 },
        { duration: '1m', target: 200 },
        { duration: '1m', target: 200 },
        { duration: '30s', target: 0 },
      ],
    },
  },
  thresholds: {
    'http_req_duration{name:FeedQuery}': ['p(95)<1500'],
    'http_req_duration{name:DetailQuery}': ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
};

const FEED_QUERY = `
  query Feed { tombstones(first: 20) { edges { node {
    id title story burialStyle anonymousName respectCount avatarUrl
    location { country city }
  } } } }
`;

const DETAIL_QUERY = `
  query Detail($id: String!) {
    tombstone(id: $id) { id title story avatarUrl respectCount }
    relatedTombstones(tombstoneId: $id, limit: 5) { id title avatarUrl }
  }
`;

export function setup() {
  const res = http.post(
    BASE_URL,
    JSON.stringify({
      query: `query { tombstones(first: 100) { edges { node { id } } } }`,
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  const ids = JSON.parse(res.body).data.tombstones.edges.map((e) => e.node.id);
  if (ids.length === 0) throw new Error('Run seed:loadtest first');
  return { ids };
}

function feedRequest() {
  const res = http.post(
    BASE_URL,
    JSON.stringify({ query: FEED_QUERY }),
    { headers: { 'Content-Type': 'application/json' }, tags: { name: 'FeedQuery' } },
  );
  check(res, { 'feed 200': (r) => r.status === 200 });
}

function detailRequest(ids) {
  const id = ids[Math.floor(Math.random() * ids.length)];
  const res = http.post(
    BASE_URL,
    JSON.stringify({ query: DETAIL_QUERY, variables: { id } }),
    { headers: { 'Content-Type': 'application/json' }, tags: { name: 'DetailQuery' } },
  );
  check(res, { 'detail 200': (r) => r.status === 200 });
}

export default function (data) {
  if (Math.random() < 0.9) {
    feedRequest();
  } else {
    detailRequest(data.ids);
  }
  sleep(Math.random() * 1 + 0.5);
}
