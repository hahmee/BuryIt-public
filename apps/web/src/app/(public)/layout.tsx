import { AppShell } from '@/components/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | BuryIt',
    default: 'BuryIt - Bury It. Rest in Peace.'
  },
  description:
    'A graveyard for your failures, regrets, exes, and cringe moments. Share, bury, and ascend.',
  robots: { index: true, follow: true }
};

export default function MarketingLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <main className='relative min-h-screen bg-[#0a0a0a]'>
      <div className='relative z-10'>
        <AppShell>{children}</AppShell>
      </div>
    </main>
  );
}
