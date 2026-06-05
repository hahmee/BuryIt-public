import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { NextRequest, NextResponse } from 'next/server';

const PROD = process.env.NODE_ENV === 'production';
const BE = process.env.BACKEND_URL!;

const VERIFY_MAGIC_LINK_MUT = `
  mutation VerifyMagicLink($token: String!) {
    verifyMagicLink(token: $token) {
      accessToken
      refreshToken
    }
  }
`;

/**
 * Verify magic link token and set auth cookies
 * This is called when user clicks the magic link in their email
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token');
  const baseUrl = url.origin;

  const redirect = (path: string) =>
    NextResponse.redirect(new URL(path, baseUrl), { status: 307 });

  if (!token) {
    return redirect('/sign-in?error=missing_token');
  }

  try {
    // 1) Verify token with backend
    const beRes = await fetch(`${BE}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        query: VERIFY_MAGIC_LINK_MUT,
        variables: { token }
      }),
      cache: 'no-store'
    });

    const beJson: any = await beRes.json().catch(() => ({}));

    if (!beRes.ok || beJson?.errors?.length) {
      const errorMessage = beJson?.errors?.[0]?.message || 'invalid_token';
      const errorCode = errorMessage.includes('expired')
        ? 'link_expired'
        : errorMessage.includes('already been used')
          ? 'link_used'
          : 'invalid_token';
      return redirect(`/sign-in?error=${errorCode}`);
    }

    const { accessToken, refreshToken } = beJson?.data?.verifyMagicLink ?? {};
    if (!accessToken || !refreshToken) {
      return redirect('/sign-in?error=invalid_tokens');
    }

    // 2) Set cookies and redirect
    const res = redirect('/');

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

    return res;
  } catch (error) {
    console.error('Magic link verify error:', error);
    return redirect('/sign-in?error=verification_failed');
  }
}
