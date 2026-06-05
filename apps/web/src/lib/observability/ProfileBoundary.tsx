'use client';

import { Profiler, type ReactNode } from 'react';
import { reportProfilerCommit } from './profiler';

interface ProfileBoundaryProps {
  id: string;
  children: ReactNode;
}

const ENABLED =
  process.env.NODE_ENV !== 'production' || !!process.env.NEXT_PUBLIC_SENTRY_DSN;

export function ProfileBoundary({ id, children }: ProfileBoundaryProps) {
  if (!ENABLED) return <>{children}</>;
  return (
    <Profiler
      id={id}
      onRender={(profilerId, phase, actualDuration, baseDuration) => {
        reportProfilerCommit(profilerId, phase, actualDuration, baseDuration);
      }}
    >
      {children}
    </Profiler>
  );
}
