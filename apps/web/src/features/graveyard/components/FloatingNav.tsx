'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, User, Menu, X, Globe } from 'lucide-react';
import { Shovel } from '@/components/icons/Shovel';
import { Button } from '@/components/ui/button';
import { NavItem } from '@/components/ui/nav-item';

export function FloatingNav() {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Show nav after scrolling past hero (roughly 400vh = 4 screen heights)
  useEffect(() => {
    const updateVisibility = () => {
      const threshold = window.innerHeight * 3.5; // After storytelling hero
      setIsVisible(window.scrollY > threshold);
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  return (
    <>
      {/* Floating Navigation Bar */}
      <AnimatePresence>
        {isVisible && (
          <motion.header
            className='fixed top-4 left-1/2 z-50 -translate-x-1/2'
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className='flex items-center gap-2 rounded-full border border-zinc-800/50 bg-zinc-950/80 px-2 py-2 shadow-2xl shadow-black/50 backdrop-blur-xl'>
              {/* Logo */}
              <Link
                href='/'
                className='flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors hover:bg-zinc-800/50'
              >
                <Shovel className='h-5 w-5 text-zinc-400' />
                <span
                  className='hidden text-sm text-white sm:block'
                  style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}
                >
                  BuryIt
                </span>
              </Link>

              {/* Divider */}
              <div className='hidden h-6 w-px bg-zinc-800 sm:block' />

              {/* Desktop Navigation */}
              <nav className='hidden items-center gap-1 sm:flex'>
                <NavItem asChild size='xs'>
                  <Link href='/'>Feed</Link>
                </NavItem>
                <NavItem
                  asChild
                  size='xs'
                  icon={<Globe className='h-3.5 w-3.5' />}
                >
                  <Link href='/map'>Map</Link>
                </NavItem>
                <NavItem asChild size='xs'>
                  <Link href='/hall-of-fame'>Hall of Fame</Link>
                </NavItem>
              </nav>

              {/* Divider */}
              <div className='hidden h-6 w-px bg-zinc-800 sm:block' />

              {/* Actions */}
              <div className='flex items-center gap-1'>
                <Button asChild variant='primary' size='sm' className='px-4'>
                  <Link href='/bury'>
                    <Plus className='mr-1 h-4 w-4' />
                    <span className='hidden sm:inline'>Bury</span>
                  </Link>
                </Button>
                <Button
                  asChild
                  variant='ghost'
                  size='icon'
                  className='rounded-full hover:bg-zinc-800/50'
                >
                  <Link href='/my-graveyard'>
                    <User className='h-4 w-4 text-zinc-400' />
                  </Link>
                </Button>

                {/* Mobile Menu Toggle */}
                <Button
                  variant='ghost'
                  size='icon'
                  className='rounded-full hover:bg-zinc-800/50 sm:hidden'
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? (
                    <X className='h-4 w-4 text-zinc-400' />
                  ) : (
                    <Menu className='h-4 w-4 text-zinc-400' />
                  )}
                </Button>
              </div>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
              {isMobileMenuOpen && (
                <motion.div
                  className='absolute top-full left-1/2 mt-2 w-48 -translate-x-1/2 overflow-hidden rounded-2xl border border-zinc-800/50 bg-zinc-950/95 shadow-2xl backdrop-blur-xl sm:hidden'
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                >
                  <nav className='flex flex-col p-2'>
                    <NavItem
                      asChild
                      size='sm'
                      className='justify-start rounded-xl'
                    >
                      <Link href='/' onClick={() => setIsMobileMenuOpen(false)}>
                        Feed
                      </Link>
                    </NavItem>
                    <NavItem
                      asChild
                      size='sm'
                      icon={<Globe className='h-4 w-4' />}
                      className='justify-start rounded-xl'
                    >
                      <Link
                        href='/map'
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Map
                      </Link>
                    </NavItem>
                    <NavItem
                      asChild
                      size='sm'
                      className='justify-start rounded-xl'
                    >
                      <Link
                        href='/hall-of-fame'
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Hall of Fame
                      </Link>
                    </NavItem>
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Always visible floating "Bury" button - before nav appears */}
      <AnimatePresence>
        {!isVisible && (
          <motion.div
            className='fixed top-6 right-6 z-50'
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ delay: 2 }}
          >
            <Button
              asChild
              className='group rounded-full border border-zinc-700/50 bg-zinc-900/80 px-5 py-2.5 shadow-2xl shadow-black/50 backdrop-blur-xl hover:border-zinc-600 hover:bg-zinc-800'
            >
              <Link href='/bury'>
                <Plus className='mr-2 h-4 w-4 text-zinc-400 transition-colors group-hover:text-white' />
                <span className='text-sm text-zinc-300 transition-colors group-hover:text-white'>
                  Bury Something
                </span>
              </Link>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
