import AuthForm from '@/features/auth/components/AuthForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In',
  description:
    'Sign in to BuryIt to bury your secrets and explore the graveyard.'
};

export default async function Page({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <>
      {error && (
        <div className='fixed top-4 left-1/2 z-50 -translate-x-1/2'>
          <div className='rounded-lg border border-red-900/50 bg-red-950/90 px-4 py-3 backdrop-blur-sm'>
            <p className='text-sm text-red-400'>Login failed: {error}</p>
          </div>
        </div>
      )}
      <AuthForm />
    </>
  );
}
