import { Geist_Mono, Inter, Poppins } from 'next/font/google';

import { cn } from '@/lib/utils';

// 실제 사용 폰트만 로드 (7개 → 3개로 축소)
const fontSans = Inter({
  subsets: ['latin'],
  variable: '--font-sans', // Tailwind font-sans 클래스와 연결
  display: 'swap'
});

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap'
});

const fontPoppins = Poppins({
  subsets: ['latin'],
  weight: ['600'], // Logo에서 600만 사용
  variable: '--font-poppins',
  display: 'swap'
});

export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontPoppins.variable
);
