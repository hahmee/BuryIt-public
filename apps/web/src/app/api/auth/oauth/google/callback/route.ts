// app/api/auth/oauth/google/callback/route.ts
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const BE = process.env.BACKEND_URL!;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

const SOCIAL_LOGIN_MUT = `
  mutation SocialLogin($input: SocialLoginInput!) {
    socialLogin(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

/**
 * Google OAuth callback handler that completes the authentication flow.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  const store = await cookies();
  const savedState = store.get('oauth_state')?.value;
  const returnTo = safeReturnTo(store.get('oauth_returnTo')?.value);

  const redirect = (pathOrAbs: string) =>
    NextResponse.redirect(
      pathOrAbs.startsWith('http') ? pathOrAbs : new URL(pathOrAbs, req.url),
      { status: 307 }
    );

  if (error) {
    return redirect(`/sign-in?error=google_${error}`);
  }

  if (!code || !state || !savedState || state !== savedState) {
    return redirect(`/sign-in?error=oauth_state_mismatch`);
  }

  try {
    // 1) Google access_token 교환
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: GOOGLE_REDIRECT_URI
      }).toString()
    });

    const tokenJson: any = await tokenRes.json();
    const googleAccessToken = tokenJson?.access_token;
    if (!googleAccessToken) {
      console.error('Google token exchange failed:', tokenJson);
      return redirect(`/sign-in?error=google_token_exchange_failed`);
    }

    // 2) 우리 BE에 SocialLogin
    const beRes = await fetch(`${BE}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: SOCIAL_LOGIN_MUT,
        variables: {
          input: { provider: 'GOOGLE', accessToken: googleAccessToken }
        }
      }),
      cache: 'no-store'
    });

    const beJson: any = await beRes.json().catch(() => ({}));

    if (!beRes.ok || beJson?.errors?.length) {
      console.error('Backend social login failed:', beJson?.errors);
      return redirect(`/sign-in?error=be_social_login_failed`);
    }

    const { accessToken, refreshToken } = beJson?.data?.socialLogin ?? {};

    if (!accessToken || !refreshToken) {
      return redirect(`/sign-in?error=invalid_tokens`);
    }

    // 3) HttpOnly 쿠키 세팅 + 리다이렉트
    const res = redirect(returnTo);

    // 해당 응답에 쿠키 세팅
    res.cookies.set(COOKIE_NAMES.access, accessToken, {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/'
    });
    res.cookies.set(COOKIE_NAMES.refresh, refreshToken, {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/'
    });

    // OAuth state cookie 정리
    res.cookies.set('oauth_state', '', {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/',
      maxAge: 0
    });
    res.cookies.set('oauth_returnTo', '', {
      httpOnly: true,
      secure: PROD,
      sameSite: 'lax',
      path: '/',
      maxAge: 0
    });

    return res;
  } catch (err) {
    console.error('Google OAuth unexpected error:', err);
    return redirect(`/sign-in?error=oauth_unexpected`);
  }
}
