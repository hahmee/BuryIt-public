import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import UrqlClientProvider from '@/lib/UrqlClientProvider';

export function UrqlWrapper({ children }: { children: ReactNode }) {
  return <UrqlClientProvider>{children}</UrqlClientProvider>;
}

export function renderWithUrql(ui: ReactElement): RenderResult {
  return render(<UrqlWrapper>{ui}</UrqlWrapper>);
}
