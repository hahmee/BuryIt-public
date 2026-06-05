import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // 프로덕션에서만 활성화
  enabled: process.env.NODE_ENV === 'production',

  // 샘플링 비율
  tracesSampleRate: 0.1,

  // 에러는 100% 수집
  sampleRate: 1.0,

  // 디버그 모드
  debug: false,

  // 릴리즈 버전
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA
});
