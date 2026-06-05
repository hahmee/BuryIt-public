'use client';

import { memo, useState, useEffect } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import Link from 'next/link';
import { Logo } from '@/components/common/Logo';
import { usePathname } from 'next/navigation';
import {
  Map,
  Plus,
  User,
  Trophy,
  Menu,
  X,
  PanelLeftClose,
  PanelLeft,
  Search,
  LogOut,
  Settings,
  Loader2,
  MapPin,
  ScrollText
} from 'lucide-react';
import { Shovel } from '@/components/icons/Shovel';
import { Button } from '@/components/ui/button';
import { NavItem } from '@/components/ui/nav-item';
import { SearchBar } from './SearchBar';
import { MobileSearchDrawer } from './MobileSearchDrawer';
import { MobileHotDrawer } from './MobileHotDrawer';
import { Fire } from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/lib/AuthContext';
import {
  useLayoutStore,
  useSidebarCollapsed,
  useMobileMenuOpen,
  useIsStarMode
} from '@/stores';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface AppShellProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  trendingSlot?: React.ReactNode; // ISR로 prefetch된 트렌딩 데이터
}

export function AppShell({
  children,
  showSidebar = true,
  trendingSlot
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileHotOpen, setMobileHotOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)'); // lg breakpoint

  // Zustand 스토어
  const sidebarCollapsed = useSidebarCollapsed();
  const mobileMenuOpen = useMobileMenuOpen();
  const isStarMode = useIsStarMode();
  const { toggleSidebar, setMobileMenuOpen, closeMobileMenu } =
    useLayoutStore();

  // 라우트 변경 시 모바일 메뉴 닫기
  useEffect(() => {
    closeMobileMenu();
  }, [pathname, closeMobileMenu]);

  // ESC 키로 모바일 메뉴 닫기
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileMenu();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [closeMobileMenu]);

  return (
    <div className='min-h-screen bg-[#0a0a0a]'>
      {/* Top Header - Fixed */}
      <header className='fixed top-0 right-0 left-0 z-50 border-b border-zinc-800/50 bg-[#0a0a0a]/95 backdrop-blur-xl'>
        <div className='flex h-14 items-center justify-between px-4'>
          {/* Left: Menu + Logo */}
          <div className='flex items-center gap-3'>
            {/* Mobile menu button */}
            {showSidebar && (
              <Button
                variant='icon-ghost'
                size='icon'
                onClick={() => setMobileMenuOpen(true)}
                className='lg:hidden'
              >
                <Menu className='h-5 w-5' />
              </Button>
            )}

            {/* Desktop sidebar toggle */}
            {showSidebar && (
              <Button
                variant='icon-ghost'
                size='icon'
                onClick={toggleSidebar}
                className='hidden lg:flex'
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? (
                  <PanelLeft className='h-5 w-5' />
                ) : (
                  <PanelLeftClose className='h-5 w-5' />
                )}
              </Button>
            )}

            {/* Logo */}
            <Logo size={28} textSize='lg' />
          </div>

          {/* Center: Desktop Search Bar */}
          {!isStarMode && (
            <div className='hidden flex-1 justify-center px-8 lg:flex'>
              <SearchBar className='w-full max-w-md' />
            </div>
          )}

          {/* Right: Actions */}
          <div className='flex items-center gap-1 sm:gap-2'>
            {/* Hot button (tablet only - mobile has MobileHotSection, desktop has sidebar) */}
            {!isStarMode && (
              <Button
                variant='icon-ghost'
                size='icon'
                className='hidden rounded-full sm:flex lg:hidden'
                title='Hot'
                onClick={() => setMobileHotOpen(true)}
              >
                <Fire className='h-5 w-5' weight='bold' />
              </Button>
            )}
            {/* Mobile Search button (mobile only, hidden in star mode) */}
            {!isStarMode && (
              <Button
                variant='icon-ghost'
                size='icon'
                className='rounded-full lg:hidden'
                title='Search'
                onClick={() => setMobileSearchOpen(true)}
              >
                <Search className='h-5 w-5' />
              </Button>
            )}
            <Button
              asChild
              variant='primary'
              size='sm'
              className='rounded-full'
            >
              <Link href='/bury'>
                <Plus className='h-4 w-4' />
                <span className='hidden sm:inline'>Bury</span>
              </Link>
            </Button>
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className='fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
            />

            {/* Mobile Sidebar */}
            <motion.aside
              className='fixed top-0 left-0 z-50 h-full w-72 overflow-y-auto border-r border-zinc-800 bg-[#0a0a0a] lg:hidden'
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className='p-4'>
                {/* Header */}
                <div className='mb-6 flex items-center justify-between'>
                  <Logo size={28} textSize='xl' />
                  <Button
                    variant='icon-ghost'
                    size='icon'
                    onClick={closeMobileMenu}
                  >
                    <X className='h-5 w-5' />
                  </Button>
                </div>

                {/* Navigation */}
                <SidebarContent
                  pathname={pathname}
                  collapsed={false}
                  trendingSlot={trendingSlot}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main layout with sidebar */}
      <div className='flex pt-14'>
        {/* Desktop Sidebar - JS 조건부 렌더링으로 불필요한 API 호출 방지 */}
        {showSidebar && isDesktop && (
          <aside
            className={`sticky top-14 h-[calc(100vh-3.5rem)] shrink-0 border-r border-zinc-800/50 transition-all duration-300 ${
              sidebarCollapsed ? 'w-16' : 'w-64'
            }`}
          >
            <div
              className={`h-full overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-track]:bg-transparent ${
                sidebarCollapsed ? 'p-2' : 'p-4'
              }`}
            >
              <SidebarContent
                pathname={pathname}
                collapsed={sidebarCollapsed}
                trendingSlot={trendingSlot}
              />
            </div>
          </aside>
        )}

        {/* Main content */}
        <main className='min-w-0 flex-1'>{children}</main>
      </div>

      {/* Mobile Search Drawer */}
      <MobileSearchDrawer
        open={mobileSearchOpen}
        onOpenChange={setMobileSearchOpen}
      />

      {/* Mobile Hot Drawer */}
      <MobileHotDrawer open={mobileHotOpen} onOpenChange={setMobileHotOpen} />
    </div>
  );
}

interface SidebarContentProps {
  pathname: string | null;
  collapsed: boolean;
  trendingSlot?: React.ReactNode;
}

const SidebarContent = memo(function SidebarContent({
  pathname,
  collapsed,
  trendingSlot
}: SidebarContentProps) {
  const { isAuthenticated } = useAuth();

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' || pathname?.startsWith('/grave/');
    }
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <>
      <nav className='space-y-1'>
        <NavItem
          asChild
          fullWidth
          icon={<ScrollText className='h-5 w-5' />}
          active={isActive('/')}
          size={collapsed ? 'icon' : 'default'}
        >
          <Link href='/' title={collapsed ? 'Feed' : undefined}>
            {!collapsed && 'Feed'}
          </Link>
        </NavItem>
        <NavItem
          asChild
          fullWidth
          icon={<Map className='h-5 w-5' />}
          active={isActive('/map')}
          size={collapsed ? 'icon' : 'default'}
        >
          <Link href='/map' title={collapsed ? 'Map' : undefined}>
            {!collapsed && 'Map'}
          </Link>
        </NavItem>
        <NavItem
          asChild
          fullWidth
          icon={<MapPin className='h-5 w-5' />}
          active={isActive('/place')}
          size={collapsed ? 'icon' : 'default'}
        >
          <Link href='/place' title={collapsed ? 'Places' : undefined}>
            {!collapsed && 'Places'}
          </Link>
        </NavItem>
        <NavItem
          asChild
          fullWidth
          icon={<Trophy className='h-5 w-5' />}
          active={isActive('/hall-of-fame')}
          size={collapsed ? 'icon' : 'default'}
        >
          <Link
            href='/hall-of-fame'
            title={collapsed ? 'Hall of Fame' : undefined}
          >
            {!collapsed && 'Hall of Fame'}
          </Link>
        </NavItem>
        {isAuthenticated && (
          <NavItem
            asChild
            fullWidth
            icon={<User className='h-5 w-5' />}
            active={isActive('/my-graveyard')}
            size={collapsed ? 'icon' : 'default'}
          >
            <Link
              href='/my-graveyard'
              title={collapsed ? 'My Graveyard' : undefined}
            >
              {!collapsed && 'My Graveyard'}
            </Link>
          </NavItem>
        )}
      </nav>

      {!collapsed && (
        <>
          <Button asChild variant='primary' size='pill' className='mt-4 w-full'>
            <Link href='/bury'>
              <Plus className='h-5 w-5' />
              Bury Something
            </Link>
          </Button>

          <div className='my-6 border-t border-zinc-800' />

          {/* 트렌딩 해시태그 - ISR로 prefetch된 데이터 */}
          {trendingSlot}
        </>
      )}

      {collapsed && (
        <div className='mt-4 flex justify-center'>
          <Button
            asChild
            variant='primary'
            size='icon'
            className='rounded-full'
            title='Bury Something'
          >
            <Link href='/bury'>
              <Plus className='h-5 w-5' />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
});

function UserMenu() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  if (isLoading) {
    return (
      <div className='flex h-11 w-11 items-center justify-center rounded-full text-zinc-400 sm:h-9 sm:w-9'>
        <Loader2 className='h-5 w-5 animate-spin' />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link
        href='/sign-in'
        className='flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white sm:h-9'
      >
        Sign in
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='icon-ghost'
          size='icon'
          className='overflow-hidden rounded-full border border-zinc-700 hover:border-zinc-500 hover:bg-transparent'
          title='My Account'
        >
          <User className='h-5 w-5 text-zinc-400' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='w-56 border-zinc-800 bg-zinc-900'
      >
        <DropdownMenuLabel className='font-normal'>
          <p className='text-sm text-zinc-300'>{user?.email || 'My Account'}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='bg-zinc-800' />
        <DropdownMenuItem asChild>
          <Link
            href='/my-graveyard'
            className='flex cursor-pointer items-center text-zinc-300 hover:text-white'
          >
            <Shovel className='mr-2 h-4 w-4' />
            My Graveyard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link
            href='/settings'
            className='flex cursor-pointer items-center text-zinc-300 hover:text-white'
          >
            <Settings className='mr-2 h-4 w-4' />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className='bg-zinc-800' />
        <DropdownMenuItem
          onClick={logout}
          className='cursor-pointer text-red-400 focus:bg-red-500/10 focus:text-red-400'
        >
          <LogOut className='mr-2 h-4 w-4' />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
