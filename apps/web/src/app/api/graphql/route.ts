// app/api/graphql/route.ts
// ============================================
// BFF (Backend For Frontend) - GraphQL 프록시
// ============================================
// 역할: 클라이언트 → 이 파일 → 백엔드(NestJS)
// 1. 쿠키에서 토큰 꺼내서 Authorization 헤더에 붙임
// 2. 401 에러 시 자동으로 토큰 갱신 후 재시도
// 3. 클라이언트는 토큰 관리 신경 안 써도 됨
// ============================================

import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { ACCESS_MAX_AGE_SEC, REFRESH_MAX_AGE_SEC } from '@/lib/durations';
import { refreshAccessToken } from '@/lib/refreshToken';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// 환경 변수
const BE = process.env.BACKEND_URL!; // 백엔드 URL (예: Railway)
const PROD = process.env.NODE_ENV === 'production';

// ============================================
// 백엔드로 토큰 붙여서 GraphQL 요청 전달
// ============================================
async function forwardGraphQL(body: string, bearer?: string) {
  const h: Record<string, string> = { 'content-type': 'application/json' };

  // 토큰 있으면 Authorization 헤더에 붙임
  if (bearer) h.authorization = `Bearer ${bearer}`;

  return fetch(`${BE}/graphql`, {
    method: 'POST',
    headers: h,
    body,
    cache: 'no-store'
  });
}

// ============================================
// 백엔드 응답의 Set-Cookie를 클라이언트에 전달
// ============================================
function relaySetCookies(from: Response, to: NextResponse) {
  const getAll =
    typeof from.headers.getSetCookie === 'function'
      ? from.headers.getSetCookie()
      : [];

  if (getAll && getAll.length) {
    for (const sc of getAll) to.headers.append('set-cookie', sc);
    return;
  }

  const single = from.headers.get('set-cookie');
  if (single) to.headers.append('set-cookie', single);
}

// ============================================
// 백엔드 응답을 클라이언트에 전달
// ============================================
function passJson(be: Response) {
  return be.text().then((txt) => {
    const out = new NextResponse(txt, {
      status: be.status,
      headers: { 'content-type': 'application/json' }
    });

    relaySetCookies(be, out);
    return out;
  });
}

// ============================================
// 401 에러인지 확인 (토큰 만료)
// ============================================
function isGqlUnauth(beStatus: number, gql: any) {
  // HTTP 401이면 바로 true
  if (beStatus === 401) return true;

  // GraphQL 에러 중 인증 관련 에러 확인
  const errs = gql?.errors;
  if (!Array.isArray(errs)) return false;

  return errs.some(
    (e: any) =>
      e?.extensions?.code === 'UNAUTHENTICATED' ||
      e?.extensions?.originalError?.statusCode === 401 ||
      e?.message === 'Unauthorized'
  );
}

// ============================================
// 세션 만료 처리 (쿠키 삭제 + 401 응답)
// ============================================
function sessionExpired() {
  // BFF가 보내는 응답 (route.ts)
  const out = NextResponse.json({ code: 'SESSION_EXPIRED' }, { status: 401 });

  // 쿠키 삭제
  for (const n of [COOKIE_NAMES.access, COOKIE_NAMES.refresh]) {
    out.cookies.set(n, '', {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/',
      maxAge: 0
    });
  }
  return out;
}

// ============================================
// 메인 핸들러: POST /api/graphql
// ============================================
export async function POST(req: NextRequest) {
  const body = await req.text();
  const c = await cookies();

  // 1) 쿠키에서 토큰 꺼냄
  const at = c.get(COOKIE_NAMES.access)?.value; // access token
  const rt = c.get(COOKIE_NAMES.refresh)?.value; // refresh token

  // 2) 백엔드로 1차 요청
  let be = await forwardGraphQL(body, at);

  // 3) 응답 파싱
  const text1 = await be.clone().text();
  let json1: any = null;
  try {
    json1 = text1 ? JSON.parse(text1) : null;
  } catch (err) {
    console.error('[BFF/graphql] JSON 파싱 실패:', err);
  }

  // 4) 401인지 확인
  const unauth = isGqlUnauth(be.status, json1);

  // 5) 정상 응답이면 그대로 전달
  if (!unauth) {
    return passJson(be);
  }

  // ============================================
  // 여기서부터 토큰 만료 처리 (401)
  // ============================================

  // 6) refresh 토큰 없으면 세션 만료
  if (!rt) {
    return sessionExpired();
  }

  // 7) refreshAccessToken 직접 호출 (Promise 캐싱으로 동시 요청 시 중복 방지)
  const result = await refreshAccessToken(rt);

  if (!result) {
    return sessionExpired();
  }

  // 8) 새 토큰으로 원래 요청 재시도
  be = await forwardGraphQL(body, result.accessToken);

  // 9) 응답 전달 + 새 토큰 쿠키 설정
  const retryText = await be.text();
  const out = new NextResponse(retryText, {
    status: be.status,
    headers: { 'content-type': 'application/json' }
  });
  relaySetCookies(be, out);

  out.cookies.set(COOKIE_NAMES.access, result.accessToken, {
    httpOnly: true,
    secure: PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE_SEC
  });

  if (result.refreshToken) {
    out.cookies.set(COOKIE_NAMES.refresh, result.refreshToken, {
      httpOnly: true,
      secure: PROD,
      sameSite: 'strict',
      path: '/',
      maxAge: REFRESH_MAX_AGE_SEC
    });
  }

  return out;
}
