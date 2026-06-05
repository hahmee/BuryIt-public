// app/api/auth/login/route.ts
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { ACCESS_MAX_AGE_SEC, REFRESH_MAX_AGE_SEC } from '@/lib/durations';
import { NextRequest, NextResponse } from 'next/server';

const BE = process.env.BACKEND_URL!;
const IS_PROD = process.env.NODE_ENV === 'production';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json(
      { message: 'Missing credentials' },
      { status: 400 }
    );
  }

  const r = await fetch(`${BE}/graphql`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `
        mutation Login($data: LoginInput!) {
          login(data: $data) {
            accessToken
            refreshToken
            user { id email nickname role }
          }
        }
      `,
      variables: { data: { email: String(email).toLowerCase(), password } }
    }),
    cache: 'no-store'
  });

  if (!r.ok) {
    const detail = await r.text().catch(() => '');
    return NextResponse.json(
      { message: 'GraphQL HTTP error', detail },
      { status: r.status }
    );
  }

  const payload = await r.json().catch(() => ({}));
  if (payload.errors?.length) {
    return NextResponse.json(
      { message: 'Login failed', errors: payload.errors },
      { status: 400 }
    );
  }

  const auth = payload?.data?.login;
  const at = auth?.accessToken;
  const rt = auth?.refreshToken;

  if (!at) {
    return NextResponse.json(
      { message: 'No access token from backend' },
      { status: 502 }
    );
  }

  const res = NextResponse.json({ success: true, user: auth.user ?? null });

  // Access: lax, 만료 일치
  res.cookies.set(COOKIE_NAMES.access, at, {
    httpOnly: true, // ← JS에서 접근 불가!
    secure: IS_PROD, // HTTPS에서만
    sameSite: 'lax', // 외부 링크로 들어와도 로그인 유지되어야 함
    path: '/',
    maxAge: ACCESS_MAX_AGE_SEC
  });

  // Refresh: strict, 만료 길게
  if (rt) {
    res.cookies.set(COOKIE_NAMES.refresh, rt, {
      httpOnly: true, // ← JS에서 접근 불가!
      secure: IS_PROD,
      sameSite: 'strict', // ← 더 엄격(외부에서 올 일 없음 (우리 BFF만 호출)
      path: '/',
      maxAge: REFRESH_MAX_AGE_SEC
    });
  }

  return res; // ← 응답에 Set-Cookie 헤더 포함되어 브라우저로 감
}
