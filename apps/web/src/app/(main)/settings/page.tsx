import { Metadata } from 'next';
import { SettingsView } from '@/features/settings';

export const metadata: Metadata = {
  title: 'Settings | BuryIt',
  description: 'Manage your account settings'
};

export default function SettingsPage() {
  return <SettingsView />;
}
