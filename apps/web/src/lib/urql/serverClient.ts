// lib/urql/serverClient.ts
import { cacheExchange, createClient, fetchExchange } from '@urql/core';
import { registerUrql } from '@urql/next/rsc';
import { cookies } from 'next/headers';
import { cache } from 'react';

// BFF를 거치지 않고 백엔드에 직접 요청 (서버→서버 통신이라 BFF 불필요)
function getServerGraphqlUrl() {
  // SSR에서는 절대 경로가 필요
  if (process.env.INTERNAL_GRAPHQL_URL) {
    return process.env.INTERNAL_GRAPHQL_URL;
  }

  if (process.env.BACKEND_URL) {
    return `${process.env.BACKEND_URL}/graphql`;
  }

  return 'http://localhost:3000/graphql';
}

// ============================================
// 비인증 클라이언트 (registerUrql)
// ============================================
function makeServerClient() {
  return createClient({
    url: getServerGraphqlUrl(),
    exchanges: [cacheExchange, fetchExchange],
    fetchOptions: {
      method: 'POST'
    },
    preferGetMethod: false
  });
}

// registerUrql: 알아서 dehydrate/hydrate 처리
// 1. 서버에서 getClient()로 쿼리 실행하면 → 결과를 자동으로 dehydrate (직렬화해서 HTML에 심기)
// 2. 브라우저에서 UrqlProvider가 마운트되면 → 자동으로 hydrate (데이터 복원)
export const { getClient } = registerUrql(makeServerClient);

// ============================================
// 인증 클라이언트 (React cache로 요청 단위 메모이제이션)
// ============================================

/**
 *  인증 페이지 (수동 쿠키 전달)
 */
export const getAuthenticatedClient = cache(async () => {
  // 1. 쿠키 읽기 (await 필요!)
  const cookieStore = await cookies();

  // 2. 쿠키를 문자열로 변환해서 BFF에 전달
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');

  // BFF URL (localhost에서 자기 자신 호출)
  const bffUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3001';

  // 3. 쿠키를 헤더에 붙인 URQL 클라이언트 반환
  return createClient({
    url: `${bffUrl}/api/graphql`,
    exchanges: [cacheExchange, fetchExchange],
    fetchOptions: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader // 수동 전달
      }
    },
    preferGetMethod: false
  });
});
