// app/api/auth/ensure-session/route.ts
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { ACCESS_MAX_AGE_SEC, REFRESH_MAX_AGE_SEC } from '@/lib/durations';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { refreshAccessToken } from '@/lib/refreshToken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';

// BFF sessionExpired() 와 동일한 옵션. prod __Host- prefix 쿠키는
// secure/path 없이는 삭제가 무시되어 401 루프 발생.
function signOutRedirect(url: URL): NextResponse {
  const out = NextResponse.redirect(new URL('/sign-in', url));
  for (const name of [COOKIE_NAMES.access, COOKIE_NAMES.refresh]) {
    out.cookies.set(name, '', {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/',
      maxAge: 0
    });
  }
  return out;
}

// BE에 refresh 호출 → Set-Cookie로 새 토큰 심고 → 원래 페이지로 302
export async function GET(req: Request) {
  const url = new URL(req.url);
  const returnTo = safeReturnTo(url.searchParams.get('return'));

  const c = await cookies();
  const rt = c.get(COOKIE_NAMES.refresh)?.value;

  // refresh token 없으면 로그인으로 (쿠키 정리 포함)
  if (!rt) {
    return signOutRedirect(url);
  }

  // 네트워크/예외 안전: throw 도 만료와 동일하게 처리
  let result: Awaited<ReturnType<typeof refreshAccessToken>>;
  try {
    result = await refreshAccessToken(rt);
  } catch {
    result = null;
  }

  // refresh 실패 시 (토큰 만료) → 쿠키 삭제 후 로그인으로
  if (!result) {
    return signOutRedirect(url);
  }

  // 성공 시 returnTo로 리다이렉트 (SSR에서도 최신 access_token 쿠키를 볼 수 있음)
  const out = NextResponse.redirect(new URL(returnTo, url));

  // 새로운 토큰 심기 (브라우저에 쿠키 세팅)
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
