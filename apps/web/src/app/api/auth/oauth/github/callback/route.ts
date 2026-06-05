// app/api/auth/oauth/github/callback/route.ts
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const BE = process.env.BACKEND_URL!;
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID!;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET!;
const GITHUB_REDIRECT_URI = process.env.GITHUB_REDIRECT_URI!;

const SOCIAL_LOGIN_MUT = `
  mutation SocialLogin($input: SocialLoginInput!) {
    socialLogin(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

/**
 * GitHub OAuth callback handler that completes the authentication flow.
 *
 * Flow:
 * 1. Verify CSRF state token matches the one stored in cookies
 * 2. Exchange GitHub authorization code for GitHub access token
 * 3. Send GitHub access token to backend socialLogin mutation
 * 4. Receive our app's access/refresh tokens from backend
 * 5. Set tokens as HttpOnly cookies
 * 6. Clear temporary OAuth cookies (state, returnTo)
 * 7. Redirect to the original returnTo URL
 *
 * Query parameters (from GitHub):
 * - code: Authorization code from GitHub
 * - state: CSRF state token to verify
 *
 * Error handling:
 * - State mismatch -> redirect to /sign-in?error=oauth_state_mismatch
 * - GitHub token exchange failed -> /sign-in?error=github_token_exchange_failed
 * - Backend social login failed -> /sign-in?error=be_social_login_failed
 * - Invalid tokens -> /sign-in?error=invalid_tokens
 * - Unexpected error -> /sign-in?error=oauth_unexpected
 *
 * Security features:
 * - CSRF protection via state token
 * - HttpOnly cookies prevent XSS
 * - Temporary OAuth cookies are cleared after use
 * - GitHub client secret is server-side only
 *
 * @param req - The incoming callback request from GitHub
 * @returns NextResponse with redirect to returnTo URL and auth cookies
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  const store = await cookies();
  const savedState = store.get('oauth_state')?.value;
  const returnTo = safeReturnTo(store.get('oauth_returnTo')?.value);

  const redirect = (pathOrAbs: string) =>
    NextResponse.redirect(
      // 이미 절대면 그대로, 아니면 req.url 기준으로 절대화
      pathOrAbs.startsWith('http') ? pathOrAbs : new URL(pathOrAbs, req.url),
      { status: 307 }
    );

  // 1) state 검증
  if (!code || !state || !savedState || state !== savedState) {
    return redirect(`/sign-in?error=oauth_state_mismatch`);
  }

  try {
    // 2) GitHub access_token 교환
    const tokenRes = await fetch(
      'https://github.com/login/oauth/access_token',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: GITHUB_CLIENT_ID,
          client_secret: GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: GITHUB_REDIRECT_URI
        })
      }
    );

    const tokenJson: any = await tokenRes.json();
    const ghAccessToken = tokenJson?.access_token;
    if (!ghAccessToken) {
      return redirect(`/sign-in?error=github_token_exchange_failed`);
    }

    // 3) 우리 BE에 SocialLogin
    const beRes = await fetch(`${BE}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: SOCIAL_LOGIN_MUT,
        variables: { input: { provider: 'GITHUB', accessToken: ghAccessToken } }
      }),
      cache: 'no-store'
    });
    const beJson: any = await beRes.json().catch(() => ({}));

    if (!beRes.ok || beJson?.errors?.length) {
      return redirect(`/sign-in?error=be_social_login_failed`);
    }

    const { accessToken, refreshToken } = beJson?.data?.socialLogin ?? {};
    if (!accessToken || !refreshToken) {
      return redirect(`/sign-in?error=invalid_tokens`);
    }

    // 4) HttpOnly 쿠키 세팅 + OAuth state cookie 정리 + 리다이렉트
    const res = redirect(returnTo);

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
  } catch {
    return redirect(`/sign-in?error=oauth_unexpected`);
  }
}
