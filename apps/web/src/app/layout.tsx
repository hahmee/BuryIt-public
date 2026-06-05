import { WebVitals } from '@/hooks/useWebVitals';
import { ActiveThemeProvider } from '@/components/active-theme';
import { ScrollToTop } from '@/components/scroll-to-top';
import { Toaster } from '@/components/ui/sonner';
import UrqlClientProvider from '@/lib/UrqlClientProvider';
import { AuthProvider } from '@/lib/AuthContext';
import { fontVariables } from '@/lib/font';
import { cn } from '@/lib/utils';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { ThemeProvider } from 'next-themes';
import NextTopLoader from 'nextjs-toploader';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import './globals.css';
import './theme.css';

const META_THEME_COLORS = {
  light: '#ffffff',
  dark: '#09090b'
};

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://buryit.space';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'BuryIt - Bury Your Secrets, Failures & Regrets',
    template: '%s | BuryIt'
  },
  description:
    'Everyone has something to bury. Secrets, failures, regrets, cringy moments — give them a proper R.I.P. Share anonymously, pay respects, and let it go.',
  keywords: [
    'anonymous',
    'secrets',
    'confessions',
    'failures',
    'regrets',
    'bury',
    'RIP',
    'social',
    'anonymous posting'
  ],
  authors: [{ name: 'BuryIt' }],
  creator: 'BuryIt',
  publisher: 'BuryIt',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'BuryIt',
    title: 'BuryIt - Bury Your Secrets, Failures & Regrets',
    description:
      'Everyone has something to bury. Secrets, failures, regrets — give them a proper R.I.P.',
    url: BASE_URL,
    locale: 'en_US',
    images: [
      {
        url: '/assets/logos/logo.png',
        width: 512,
        height: 512,
        alt: 'BuryIt Logo'
      }
    ]
  },
  twitter: {
    card: 'summary',
    title: 'BuryIt - Bury Your Secrets, Failures & Regrets',
    description:
      'Everyone has something to bury. Secrets, failures, regrets — give them a proper R.I.P.',
    images: ['/assets/logos/logo.png']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

export const viewport: Viewport = {
  themeColor: META_THEME_COLORS.dark
};

// JSON-LD 구조화 데이터 (Google 검색 결과 로고용)
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'BuryIt',
  url: 'https://buryit.space',
  logo: 'https://buryit.space/assets/logos/logo.png',
  sameAs: [],
  description:
    'Everyone has something to bury. Secrets, failures, regrets — give them a proper R.I.P.'
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const activeThemeValue = cookieStore.get('active_theme')?.value;
  const isScaled = activeThemeValue?.endsWith('-scaled');

  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
              } catch (_) {}
            `
          }}
        />
      </head>
      <body
        className={cn(
          'bg-background min-h-screen overscroll-none font-sans antialiased',
          activeThemeValue ? `theme-${activeThemeValue}` : '',
          isScaled ? 'theme-scaled' : '',
          fontVariables
        )}
      >
        <NextTopLoader showSpinner={false} />
        <NuqsAdapter>
          <ThemeProvider
            attribute='class'
            defaultTheme='dark'
            enableSystem
            disableTransitionOnChange
          >
            <ActiveThemeProvider initialTheme={activeThemeValue ?? 'dark'}>
              <UrqlClientProvider>
                <AuthProvider>
                  <ScrollToTop />
                  <Toaster />
                  {children}
                </AuthProvider>
              </UrqlClientProvider>
            </ActiveThemeProvider>
          </ThemeProvider>
        </NuqsAdapter>
        <WebVitals />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
