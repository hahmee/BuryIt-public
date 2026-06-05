import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  enabled: process.env.NODE_ENV === 'production',

  integrations: [Sentry.browserTracingIntegration()],

  tracesSampleRate: 0.1,

  sampleRate: 1.0,

  debug: false,

  ignoreErrors: [
    // 네트워크 에러 (사용자 환경 문제)
    'Network Error',
    'Failed to fetch',
    'Load failed',
    // 취소된 요청
    'AbortError',
    // 브라우저 확장 프로그램
    'chrome-extension://',
    'moz-extension://'
  ],

  // 릴리즈 버전 (배포 추적용)
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA
});
