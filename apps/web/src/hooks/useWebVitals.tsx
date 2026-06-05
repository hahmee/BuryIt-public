'use client';

import * as Sentry from '@sentry/nextjs';
import { useReportWebVitals } from 'next/web-vitals';

const METRIC_UNITS: Record<string, string> = {
  CLS: 'none',
  FCP: 'millisecond',
  INP: 'millisecond',
  LCP: 'millisecond',
  TTFB: 'millisecond'
};

export function WebVitals() {
  useReportWebVitals((metric) => {
    Sentry.setMeasurement(
      metric.name,
      metric.value,
      METRIC_UNITS[metric.name] ?? 'none'
    );
  });
  return null;
}
