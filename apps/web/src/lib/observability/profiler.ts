import * as Sentry from '@sentry/nextjs';

const FRAME_BUDGET_MS = 16;
const SAMPLE_RATE = 0.05;

export function reportProfilerCommit(
  id: string,
  phase: 'mount' | 'update' | 'nested-update',
  actualDuration: number,
  baseDuration: number
): void {
  if (typeof window === 'undefined') return;

  if (actualDuration < FRAME_BUDGET_MS) return;
  if (phase !== 'mount' && Math.random() > SAMPLE_RATE) return;

  const span = Sentry.startInactiveSpan({
    name: `react.profiler.${id}`,
    op: 'react.profile',
    attributes: {
      'profiler.phase': phase,
      'profiler.actual_duration_ms': actualDuration,
      'profiler.base_duration_ms': baseDuration
    }
  });
  span?.end();
}
