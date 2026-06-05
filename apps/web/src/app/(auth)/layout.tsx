import { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Auth', template: '%s | BuryIt' },
  robots: { index: false, follow: false }
};

export default function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <main>
      <div>{children}</div>
    </main>
  );
}
