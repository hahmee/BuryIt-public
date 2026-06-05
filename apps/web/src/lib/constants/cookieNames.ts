// lib/constants/cookieNames.ts
// ============================================
// 인증 쿠키 이름 (단일 소스)
// ============================================
// 여러 API route와 middleware에서 중복 정의되던 쿠키명을
// 한 곳에 모아 관리합니다. 쿠키명 변경 시 이 파일만 수정하면 됩니다.
// 프로덕션에서는 __Host- 접두사로 보안 강화.

const PROD = process.env.NODE_ENV === 'production';

export const COOKIE_NAMES = {
  access: PROD ? '__Host-access_token' : 'access_token',
  refresh: PROD ? '__Host-refresh_token' : 'refresh_token'
} as const;
