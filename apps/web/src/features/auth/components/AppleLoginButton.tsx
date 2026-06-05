'use client';

import { useCallback, useState } from 'react';
import SocialButton from './SocialButton';

function AppleIcon() {
  return (
    <svg
      aria-hidden='true'
      width='18'
      height='18'
      viewBox='0 0 24 24'
      fill='currentColor'
      role='img'
      className='-mt-[1px]'
    >
      <path d='M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z' />
    </svg>
  );
}

interface Props {
  returnTo?: string;
  label?: string;
}

export default function AppleLoginButton({ returnTo = '/', label }: Props) {
  const [loading, setLoading] = useState(false);

  const handleClick = useCallback(() => {
    setLoading(true);
    const url = `/api/auth/oauth/apple/start?returnTo=${encodeURIComponent(returnTo)}`;
    window.location.assign(url);
  }, [returnTo]);

  return (
    <SocialButton onClick={handleClick} loading={loading} icon={<AppleIcon />}>
      {label ?? 'Continue with Apple'}
    </SocialButton>
  );
}
