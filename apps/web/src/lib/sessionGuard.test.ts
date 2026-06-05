import { describe, expect, it } from 'vitest';
import type { OperationResult } from '@urql/core';
import { shouldRedirectToSignIn } from './sessionGuard';

type ResultFixture = {
  operationName?: string;
  status?: number;
  data?: unknown;
};

function makeResult(opts: ResultFixture): OperationResult {
  const definition = {
    kind: 'OperationDefinition' as const,
    ...(opts.operationName ? { name: { value: opts.operationName } } : {})
  };

  return {
    operation: {
      query: {
        definitions: [definition]
      }
    },
    error: opts.status
      ? ({ response: { status: opts.status } } as never)
      : undefined,
    data: opts.data
  } as unknown as OperationResult;
}

describe('shouldRedirectToSignIn', () => {
  it('일반 쿼리가 HTTP 401 을 받으면 true 를 반환한다', () => {
    const result = makeResult({ operationName: 'Tombstones', status: 401 });
    expect(shouldRedirectToSignIn(result)).toBe(true);
  });

  it("일반 쿼리 응답 data 에 { code: 'SESSION_EXPIRED' } 가 있으면 true 를 반환한다", () => {
    const result = makeResult({
      operationName: 'Tombstones',
      data: { code: 'SESSION_EXPIRED' }
    });
    expect(shouldRedirectToSignIn(result)).toBe(true);
  });

  it('Me 쿼리가 401 을 받아도 false 를 반환한다', () => {
    const result = makeResult({ operationName: 'Me', status: 401 });
    expect(shouldRedirectToSignIn(result)).toBe(false);
  });

  it('정상 200 응답에는 false 를 반환한다', () => {
    const result = makeResult({
      operationName: 'Tombstones',
      data: { tombstones: [] }
    });
    expect(shouldRedirectToSignIn(result)).toBe(false);
  });

  it('error.response.status 가 401 이 아닌 다른 코드(예: 500) 일 때 false 를 반환한다', () => {
    const result = makeResult({ operationName: 'Tombstones', status: 500 });
    expect(shouldRedirectToSignIn(result)).toBe(false);
  });
});
