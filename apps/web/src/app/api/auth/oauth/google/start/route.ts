// app/api/auth/oauth/google/start/route.ts

/**
 * 구글 URL로 redirect하는 API 라우트
 *
 */
import { generateOAuthState } from '@/lib/oauth/generateState';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const returnTo = safeReturnTo(url.searchParams.get('returnTo'));

  // CSRF용 state 생성 후 HttpOnly 쿠키로 저장
  const state = generateOAuthState();

  // 브라우저가 Google 로그인 화면으로 리다이렉트
  const res = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?` +
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        access_type: 'offline',
        prompt: 'consent'
      }).toString(),
    { status: 307 }
  );

  // state, returnTo를 쿠키로 심어 둠
  res.cookies.set('oauth_state', state, {
    httpOnly: true,
    secure: PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10 // 10분
  });
  res.cookies.set('oauth_returnTo', returnTo, {
    httpOnly: true,
    secure: PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10
  });

  return res;
}
