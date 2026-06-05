import { Metadata } from 'next';
import { BuryComposer } from '@/features/burial/components';

export const metadata: Metadata = {
  title: 'Bury Something | BuryIt',
  description: 'Give it a proper burial. R.I.P.'
};

export default function BuryPage() {
  return <BuryComposer />;
}
