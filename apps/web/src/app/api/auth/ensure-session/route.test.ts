import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COOKIE_NAMES } from '@/lib/constants/cookieNames';
import { ACCESS_MAX_AGE_SEC, REFRESH_MAX_AGE_SEC } from '@/lib/durations';

vi.mock('@/lib/refreshToken', () => ({
  refreshAccessToken: vi.fn()
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn()
}));

import { cookies } from 'next/headers';
import { refreshAccessToken } from '@/lib/refreshToken';
import { GET } from './route';

const refreshMock = vi.mocked(refreshAccessToken);
const cookiesMock = vi.mocked(cookies);

function makeCookieStore(map: Record<string, string>) {
  return {
    get: (name: string) =>
      name in map ? { name, value: map[name] } : undefined,
    getAll: () => Object.entries(map).map(([name, value]) => ({ name, value })),
    has: (name: string) => name in map
  };
}

function buildRequest(search = ''): Request {
  return new Request(`http://localhost:3001/api/auth/ensure-session${search}`, {
    method: 'GET'
  });
}

describe('GET /api/auth/ensure-session — 성공', () => {
  beforeEach(() => {
    refreshMock.mockReset();
    cookiesMock.mockReset();
  });

  it('refresh 쿠키 + ?return=/workspace 요청 시 access 쿠키 set 후 /workspace 로 302 redirect 한다', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-old' }) as never
    );
    refreshMock.mockResolvedValue({ accessToken: 'new-access' });

    const res = await GET(buildRequest('?return=/workspace'));

    expect([302, 307]).toContain(res.status);
    expect(res.headers.get('location')).toBe('http://localhost:3001/workspace');

    expect(refreshMock).toHaveBeenCalledTimes(1);
    expect(refreshMock).toHaveBeenCalledWith('rt-old');

    const accessCookie = res.cookies.get(COOKIE_NAMES.access);
    expect(accessCookie?.value).toBe('new-access');
    expect(accessCookie?.httpOnly).toBe(true);
    expect(accessCookie?.path).toBe('/');
    expect(accessCookie?.sameSite).toBe('lax');
    expect(accessCookie?.maxAge).toBe(ACCESS_MAX_AGE_SEC);
    expect(accessCookie?.secure).toBe(process.env.NODE_ENV === 'production');
  });

  it('?return 없으면 / 로 redirect 한다', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-old' }) as never
    );
    refreshMock.mockResolvedValue({ accessToken: 'new-access' });

    const res = await GET(buildRequest());

    expect([302, 307]).toContain(res.status);
    expect(res.headers.get('location')).toBe('http://localhost:3001/');
  });

  it('백엔드가 새 refresh 토큰을 반환하면 refresh 쿠키도 갱신된다', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-old' }) as never
    );
    refreshMock.mockResolvedValue({
      accessToken: 'new-access',
      refreshToken: 'rt-new'
    });

    const res = await GET(buildRequest('?return=/workspace'));

    const refreshCookie = res.cookies.get(COOKIE_NAMES.refresh);
    expect(refreshCookie?.value).toBe('rt-new');
    expect(refreshCookie?.httpOnly).toBe(true);
    expect(refreshCookie?.path).toBe('/');
    expect(refreshCookie?.sameSite).toBe('strict');
    expect(refreshCookie?.maxAge).toBe(REFRESH_MAX_AGE_SEC);
    expect(refreshCookie?.secure).toBe(process.env.NODE_ENV === 'production');
  });

  it('백엔드가 새 refresh 를 반환하지 않으면 기존 refresh 쿠키는 그대로 유지된다', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-old' }) as never
    );
    refreshMock.mockResolvedValue({ accessToken: 'new-access' });

    const res = await GET(buildRequest('?return=/workspace'));

    expect(res.cookies.get(COOKIE_NAMES.refresh)).toBeUndefined();
    expect(res.cookies.get(COOKIE_NAMES.access)?.value).toBe('new-access');
  });
});

describe('GET /api/auth/ensure-session — 실패', () => {
  beforeEach(() => {
    refreshMock.mockReset();
    cookiesMock.mockReset();
  });

  it('refresh 쿠키 없으면 access/refresh 쿠키 삭제 후 /sign-in 으로 302 한다', async () => {
    cookiesMock.mockResolvedValue(makeCookieStore({}) as never);

    const res = await GET(buildRequest('?return=/workspace'));

    expect([302, 307]).toContain(res.status);
    expect(res.headers.get('location')).toBe('http://localhost:3001/sign-in');
    expect(refreshMock).not.toHaveBeenCalled();

    expect(res.cookies.get(COOKIE_NAMES.access)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.access)?.maxAge).toBe(0);
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.maxAge).toBe(0);
  });

  it('refreshAccessToken 이 null 반환 시 (refresh 만료) access/refresh 쿠키 삭제 후 /sign-in 으로 302 한다', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-stale' }) as never
    );
    refreshMock.mockResolvedValue(null);

    const res = await GET(buildRequest('?return=/workspace'));

    expect([302, 307]).toContain(res.status);
    expect(res.headers.get('location')).toBe('http://localhost:3001/sign-in');
    expect(refreshMock).toHaveBeenCalledWith('rt-stale');

    expect(res.cookies.get(COOKIE_NAMES.access)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.access)?.maxAge).toBe(0);
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.maxAge).toBe(0);
  });

  it('refreshAccessToken 이 throw 해도 동일하게 /sign-in 으로 302 한다 (예외 안전)', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-stale' }) as never
    );
    refreshMock.mockRejectedValue(new Error('upstream network'));

    const res = await GET(buildRequest('?return=/workspace'));

    expect([302, 307]).toContain(res.status);
    expect(res.headers.get('location')).toBe('http://localhost:3001/sign-in');

    expect(res.cookies.get(COOKIE_NAMES.access)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.access)?.maxAge).toBe(0);
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.value).toBe('');
    expect(res.cookies.get(COOKIE_NAMES.refresh)?.maxAge).toBe(0);
  });

  it('쿠키 삭제는 maxAge=0 + httpOnly + secure + path=/ 로 명시된다 (__Host- prefix 401 루프 방어)', async () => {
    cookiesMock.mockResolvedValue(
      makeCookieStore({ [COOKIE_NAMES.refresh]: 'rt-stale' }) as never
    );
    refreshMock.mockResolvedValue(null);

    const res = await GET(buildRequest('?return=/workspace'));

    for (const name of [COOKIE_NAMES.access, COOKIE_NAMES.refresh]) {
      const cookie = res.cookies.get(name);
      expect(cookie?.value).toBe('');
      expect(cookie?.maxAge).toBe(0);
      expect(cookie?.httpOnly).toBe(true);
      expect(cookie?.path).toBe('/');
      expect(cookie?.secure).toBe(process.env.NODE_ENV === 'production');
    }
  });
});
