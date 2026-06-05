// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';

function isDocumentNav(req: NextRequest) {
  const accept = req.headers.get('accept') || '';
  const purpose =
    req.headers.get('purpose') || req.headers.get('sec-purpose') || '';
  return (
    req.method === 'GET' &&
    accept.includes('text/html') &&
    !purpose.includes('prefetch')
  );
}

// 인증이 반드시 필요한 경로 (비로그인 시 로그인 페이지로)
const PROTECTED_PATHS = [
  '/workspace',
  '/mypage',
  '/bury/edit',
  '/bury/complete'
];

function isProtectedPath(pathname: string) {
  return PROTECTED_PATHS.some((p) => pathname.startsWith(p));
}

export default function middleware(req: NextRequest) {
  const isDoc = isDocumentNav(req);
  const access = req.cookies.get(COOKIE_NAMES.access)?.value;
  const refresh = req.cookies.get(COOKIE_NAMES.refresh)?.value;
  const pathname = req.nextUrl.pathname;

  // 문서 로드 전에 토큰 살리기 (refresh가 있으면 갱신 시도)
  if (isDoc && !access && refresh) {
    const url = new URL('/api/auth/ensure-session', req.url);
    url.searchParams.set('return', pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }

  // 보호 경로에서 둘다 없을 때만 로그인 페이지로
  if (isDoc && !access && !refresh && isProtectedPath(pathname)) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  return NextResponse.next();
}

// 인증이 필요하거나 인증 정보가 유용한 경로
export const config = {
  matcher: [
    '/',
    '/workspace/:path*',
    '/mypage/:path*',
    '/bury/edit/:path*',
    '/bury/complete/:path*',
    '/grave/:path*'
  ]
};
