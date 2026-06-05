'use client';

import { useCallback, useState } from 'react';
import SocialButton from './SocialButton';

function GitHubIcon() {
  return (
    <svg
      aria-hidden='true'
      width='18'
      height='18'
      viewBox='0 0 24 24'
      role='img'
      className='-mt-[1px]'
    >
      <path
        fill='currentColor'
        d='M12 2C6.48 2 2 6.58 2 12.26c0 4.51 2.87 8.33 6.85 9.68.5.1.68-.22.68-.49
           0-.24-.01-.87-.01-1.7-2.78.62-3.37-1.37-3.37-1.37-.46-1.2-1.12-1.52-1.12-1.52-.92-.64.07-.63.07-.63
           1.02.07 1.56 1.07 1.56 1.07.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.06
           0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.32.1-2.75 0 0 .84-.27 2.75 1.05.8-.23 1.66-.35 2.52-.35s1.72.12 2.52.35
           c1.9-1.32 2.74-1.05 2.74-1.05.55 1.43.2 2.49.1 2.75.64.72 1.03 1.64 1.03 2.76 0 3.93-2.34 4.79-4.57 5.05.36.32.68.95.68 1.92
           0 1.39-.01 2.5-.01 2.84 0 .27.18.59.69.49A10.04 10.04 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z'
      />
    </svg>
  );
}

interface Props {
  /** 로그인/회원가입 후 돌아갈 경로 */
  returnTo?: string;
  /** 버튼 문구 커스터마이즈 (기본: 'Continue with GitHub') */
  label?: string;
}

export default function GitHubLoginButton({ returnTo = '/', label }: Props) {
  const [loading, setLoading] = useState(false);

  const handleClick = useCallback(() => {
    setLoading(true);
    const url = `/api/auth/oauth/github/start?returnTo=${encodeURIComponent(returnTo)}`;
    // SSR 캐시 잔상 없이 명확한 이동
    window.location.assign(url);
  }, [returnTo]);

  return (
    <SocialButton onClick={handleClick} loading={loading} icon={<GitHubIcon />}>
      {label ?? 'Continue with GitHub'}
    </SocialButton>
  );
}
