/**
 * UrqlClientProvider - URQL GraphQL 클라이언트 설정
 *
 * 주요 기능:
 * 1. URQL 클라이언트 생성 및 제공
 * 2. SSR Hydration (ssrExchange)
 * 3. 정규화 캐시 + Optimistic Update (graphcacheExchange)
 * 4. 세션 만료 시 자동 리다이렉트
 *
 * Exchange 파이프라인 (순서 중요!):
 * 요청: useQuery → graphcache → ssr → map → retry → fetch
 * 응답: fetch → retry → map → ssr → graphcache → useQuery
 */
'use client';

import { devtoolsExchange } from '@urql/devtools';
import { retryExchange } from '@urql/exchange-retry';
import type { SSRExchange } from '@urql/next';
import {
  createClient,
  fetchExchange,
  mapExchange,
  ssrExchange,
  subscriptionExchange,
  UrqlProvider
} from '@urql/next';
import { createClient as createWSClient } from 'graphql-ws';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { graphcacheExchange } from './urql/graphcache';
import { shouldRedirectToSignIn } from './sessionGuard';

/**
 * SSR Exchange Context
 * - 인증 페이지에서 수동 시딩할 때 사용
 * - useSsrExchange() 훅으로 접근
 * - ssr.restoreData()로 데이터 주입 가능
 */
const SsrExchangeContext = createContext<SSRExchange | null>(null);
export const useSsrExchange = () => useContext(SsrExchangeContext);

export default function UrqlClientProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const routerRef = useRef(router);

  // router가 바뀔 때마다 ref 업데이트 (mapExchange 클로저가 항상 최신 router 참조)
  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  const [client, ssr] = useMemo(() => {
    /**
     * ssrExchange - 서버 ↔ 클라이언트 데이터 전달용 hydration store
     * ssrExchange가 HTML에서 데이터 복원 (hydrate) → 버퍼에 보관
     * 
     * 브라우저: useQuery(TOMBSTONES_QUERY) 실행
     → ssrExchange: "있어!" → 바로 반환 → 버퍼에서 삭제
     → graphcache가 정규화해서 캐시에 저장
     → 네트워크 요청 0

     */
    const ssr = ssrExchange({
      isClient: typeof window !== 'undefined'
    });

    // WebSocket 클라이언트 (Subscription용) - 브라우저에서만
    const wsUrl =
      process.env.NEXT_PUBLIC_WS_URL ??
      `ws://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3000/graphql`;

    const wsClient =
      typeof window !== 'undefined'
        ? createWSClient({
            url: wsUrl,
            connectionParams: () => ({}),
            retryAttempts: 5,
            shouldRetry: () => true
          })
        : null;

    // 1. URQL 클라이언트 생성 (핵심 설정)
    const client = createClient({
      url: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? '/api/graphql', // BFF 경유
      /**
       * Exchange 파이프라인 (순서 중요!)
       * 요청: useQuery → graphcache → ssr → map → retry → fetch
       * 응답: fetch → retry → map → ssr → graphcache → useQuery
       */
      exchanges: [
        // 개발 환경에서만 devtools 활성화
        ...(process.env.NODE_ENV === 'development' ? [devtoolsExchange] : []),
        graphcacheExchange, //캐시 체크 // 1. GraphCache(정규화 캐시) + Optimistic Update
        ssr, //SSR 데이터 체크 2. SSR 데이터 전달
        mapExchange({
          onResult(result) {
            if (
              shouldRedirectToSignIn(result) &&
              typeof window !== 'undefined'
            ) {
              routerRef.current.replace('/sign-in');
            }
            return result;
          }
        }),
        retryExchange({
          // 네트워크 에러 시 재시도
          initialDelayMs: 1000,
          maxDelayMs: 15000,
          randomDelay: true,
          maxNumberAttempts: 2,
          retryIf: (error) => {
            // SESSION_EXPIRED는 재시도하지 않음
            if (error?.response?.status === 401) {
              return false;
            }
            // 네트워크 에러만 재시도
            return !!error?.networkError;
          }
        }),
        // Subscription을 위한 WebSocket exchange
        subscriptionExchange({
          forwardSubscription(request) {
            const input = { ...request, query: request.query || '' };
            return {
              subscribe(sink) {
                if (!wsClient) {
                  return { unsubscribe: () => {} };
                }
                const unsubscribe = wsClient.subscribe(input, sink);
                return { unsubscribe: unsubscribe || (() => {}) };
              }
            };
          }
        }),
        fetchExchange // 실제 http
      ],
      suspense: false,
      fetchOptions: {
        method: 'POST',
        credentials: 'include'
      },
      preferGetMethod: false
    });

    return [client, ssr];
  }, []);

  /**
   * Provider 구조:
   * - SsrExchangeContext: useSsrExchange()로 수동 시딩 접근
   * - UrqlProvider: URQL 클라이언트 + SSR 제공
   */
  return (
    <SsrExchangeContext.Provider value={ssr}>
      <UrqlProvider client={client} ssr={ssr}>
        {children}
      </UrqlProvider>
    </SsrExchangeContext.Provider>
  );
}
