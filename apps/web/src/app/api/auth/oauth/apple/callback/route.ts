// app/api/auth/oauth/apple/callback/route.ts
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { safeReturnTo } from '@/lib/oauth/safeReturnTo';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PROD = process.env.NODE_ENV === 'production';
const BE = process.env.BACKEND_URL!;

const SOCIAL_LOGIN_MUT = `
  mutation SocialLogin($input: SocialLoginInput!) {
    socialLogin(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

/**
 * Apple OAuth callback handler.
 * Apple uses form_post response mode, so this is a POST endpoint.
 */
export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const idToken = formData.get('id_token') as string | null;
  const state = formData.get('state') as string | null;
  const error = formData.get('error') as string | null;

  const store = await cookies();
  const savedState = store.get('oauth_state')?.value;
  const returnTo = safeReturnTo(store.get('oauth_returnTo')?.value);

  const baseUrl = new URL(req.url).origin;
  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, baseUrl), { status: 307 });

  if (error) {
    return redirect(`/sign-in?error=apple_${error}`);
  }

  if (!idToken || !state || !savedState || state !== savedState) {
    return redirect(`/sign-in?error=oauth_state_mismatch`);
  }

  try {
    // 1) Send id_token to backend for verification
    const beRes = await fetch(`${BE}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: SOCIAL_LOGIN_MUT,
        variables: {
          input: { provider: 'APPLE', accessToken: idToken }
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

    // 2) Set cookies and redirect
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

    // Clear temp cookies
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
    console.error('Apple OAuth unexpected error:', err);
    return redirect(`/sign-in?error=oauth_unexpected`);
  }
}
