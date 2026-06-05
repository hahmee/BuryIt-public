import { AppShell } from '@/components/layout';

interface MainLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode; // @sidebar parallel route
}

export default function MainLayout({ children, sidebar }: MainLayoutProps) {
  return <AppShell trendingSlot={sidebar}>{children}</AppShell>;
}
