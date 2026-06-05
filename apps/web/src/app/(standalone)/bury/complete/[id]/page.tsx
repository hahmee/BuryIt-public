import { Metadata } from 'next';
import { BuryCompleteView } from '@/features/burial';

export const metadata: Metadata = {
  title: 'Burial Complete | BuryIt',
  description: 'Your burial is complete. Share it with the world.'
};

export default function BuryCompletePage() {
  return <BuryCompleteView />;
}
