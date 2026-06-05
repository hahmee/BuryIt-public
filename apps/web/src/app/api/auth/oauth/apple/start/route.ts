// app/api/auth/oauth/apple/start/route.ts
import { generateOAuthState } from '@/lib/oauth/generateState';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const APPLE_CLIENT_ID = process.env.APPLE_CLIENT_ID!;
const APPLE_REDIRECT_URI = process.env.APPLE_REDIRECT_URI!;

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const returnTo = safeReturnTo(url.searchParams.get('returnTo'));

  const state = generateOAuthState();
  const res = NextResponse.redirect(
    `https://appleid.apple.com/auth/authorize?` +
      new URLSearchParams({
        client_id: APPLE_CLIENT_ID,
        redirect_uri: APPLE_REDIRECT_URI,
        response_type: 'code id_token',
        response_mode: 'form_post',
        scope: 'name email',
        state
      }).toString(),
    { status: 307 }
  );

  res.cookies.set('oauth_state', state, {
    httpOnly: true,
    secure: PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10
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
