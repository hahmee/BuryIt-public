// app/api/auth/logout/route.ts

import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { NextResponse } from 'next/server';

const IS_PROD = process.env.NODE_ENV === 'production';

const cookieOpts = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax' as const,
  path: '/'
};

/**
 * Logout endpoint that clears authentication cookies.
 *
 * Immediately expires both access and refresh token cookies by setting maxAge to 0.
 * This effectively logs the user out on the client side.
 *
 * Response:
 * ```json
 * { "success": true }
 * ```
 *
 * @returns NextResponse with success status and expired auth cookies
 */
export async function POST() {
  const res = NextResponse.json({ success: true });
  // 즉시 만료
  res.cookies.set(COOKIE_NAMES.access, '', { ...cookieOpts, maxAge: 0 });
  res.cookies.set(COOKIE_NAMES.refresh, '', { ...cookieOpts, maxAge: 0 });
  return res;
}
