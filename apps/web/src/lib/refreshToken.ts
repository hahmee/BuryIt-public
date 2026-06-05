const BE = process.env.BACKEND_URL!;

const REFRESH_MUTATION = `
  mutation Refresh($token: JWT!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
` as const;

export type RefreshResult = {
  accessToken: string;
  refreshToken?: string;
} | null;

// ============================================
// Promise 캐싱: 동시 요청 시 중복 refresh 방지
// ============================================
// 여러 요청이 동시에 401을 받으면 모두 refresh를 시도함
// Promise 캐싱으로 첫 번째 요청만 실제 refresh하고,
// 나머지는 같은 Promise를 재사용
// 모듈 스코프
let refreshPromise: Promise<RefreshResult> | null = null;

/**
 * 백엔드에 refresh token을 보내 새로운 access/refresh token을 받아옵니다.
 * 동시 요청 시 Promise 캐싱으로 중복 호출을 방지합니다.
 *
 * @param refreshToken - 현재 유효한 refresh token
 * @returns 성공 시 새로운 토큰들, 실패 시 null
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<RefreshResult> {
  // 이미 갱신 중이면 기존 Promise 재사용
  if (refreshPromise) {
    return refreshPromise;
  }

  // 새로운 갱신 시작
  refreshPromise = doRefresh(refreshToken);

  try {
    return await refreshPromise;
  } finally {
    // 완료 후 초기화 (성공/실패 모두)
    refreshPromise = null;
  }
}

/**
 * 실제 토큰 갱신 로직 (내부 함수)
 */
async function doRefresh(refreshToken: string): Promise<RefreshResult> {
  const body = JSON.stringify({
    query: REFRESH_MUTATION,
    variables: { token: refreshToken },
    operationName: 'Refresh'
  });

  // 매 호출마다 새로운 fetch 실행
  const r = await fetch(`${BE}/graphql`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(process.env.INTERNAL_KEY
        ? { 'x-internal-key': process.env.INTERNAL_KEY }
        : {}),
      accept: 'application/json'
    },
    body,
    cache: 'no-store'
  });

  // 응답 본문 읽기
  const rText = await r.text();

  if (!r.ok) {
    console.error('[refreshAccessToken] Failed with status:', r.status, rText);
    return null;
  }

  let payload: {
    data?: { refreshToken?: { accessToken?: string; refreshToken?: string } };
  } | null = null;
  try {
    payload = rText ? JSON.parse(rText) : null;
  } catch (err) {
    console.error('[refreshAccessToken] JSON parse failed:', err);
    return null;
  }

  const accessToken = payload?.data?.refreshToken?.accessToken;
  const newRefreshToken = payload?.data?.refreshToken?.refreshToken;

  if (!accessToken) {
    console.error('[refreshAccessToken] No accessToken in response:', payload);
    return null;
  }

  return {
    accessToken,
    ...(newRefreshToken ? { refreshToken: newRefreshToken } : {})
  };
}
