// app/api/auth/oauth/github/start/route.ts
import { generateOAuthState } from '@/lib/oauth/generateState';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID!;
const GITHUB_REDIRECT_URI = process.env.GITHUB_REDIRECT_URI!;

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const returnTo = safeReturnTo(url.searchParams.get('returnTo'));

  // CSRF용 state 생성 후 HttpOnly 쿠키로 저장
  const state = generateOAuthState();
  const res = NextResponse.redirect(
    `https://github.com/login/oauth/authorize?` +
      new URLSearchParams({
        client_id: GITHUB_CLIENT_ID,
        redirect_uri: GITHUB_REDIRECT_URI,
        scope: 'repo user:email read:org',
        state,
        allow_signup: 'true'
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
