'use client';

import * as React from 'react';

import { useMediaQuery } from '@/hooks/useMediaQuery';

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from './dialog';
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from './drawer';

interface ResponsiveSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

interface ResponsiveSheetHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveSheetTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveSheetFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveSheetContentProps {
  children: React.ReactNode;
  className?: string;
}

const ResponsiveSheetContext = React.createContext<{ isDesktop: boolean }>({
  isDesktop: false
});

export function ResponsiveSheet({
  open,
  onOpenChange,
  children
}: ResponsiveSheetProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <ResponsiveSheetContext.Provider value={{ isDesktop }}>
        <Dialog open={open} onOpenChange={onOpenChange}>
          {children}
        </Dialog>
      </ResponsiveSheetContext.Provider>
    );
  }

  return (
    <ResponsiveSheetContext.Provider value={{ isDesktop }}>
      <Drawer open={open} onOpenChange={onOpenChange}>
        {children}
      </Drawer>
    </ResponsiveSheetContext.Provider>
  );
}

export function ResponsiveSheetContent({
  children,
  className
}: ResponsiveSheetContentProps) {
  const { isDesktop } = React.useContext(ResponsiveSheetContext);

  if (isDesktop) {
    return (
      <DialogContent
        className={`border-zinc-800 bg-zinc-900 ${className || ''}`}
      >
        {children}
      </DialogContent>
    );
  }

  return (
    <DrawerContent className={`border-zinc-800 bg-zinc-900 ${className || ''}`}>
      {children}
    </DrawerContent>
  );
}

export function ResponsiveSheetHeader({
  children,
  className
}: ResponsiveSheetHeaderProps) {
  const { isDesktop } = React.useContext(ResponsiveSheetContext);

  if (isDesktop) {
    return <DialogHeader className={className}>{children}</DialogHeader>;
  }

  return <DrawerHeader className={className}>{children}</DrawerHeader>;
}

export function ResponsiveSheetTitle({
  children,
  className
}: ResponsiveSheetTitleProps) {
  const { isDesktop } = React.useContext(ResponsiveSheetContext);

  if (isDesktop) {
    return (
      <DialogTitle className={`text-white ${className || ''}`}>
        {children}
      </DialogTitle>
    );
  }

  return (
    <DrawerTitle className={`text-white ${className || ''}`}>
      {children}
    </DrawerTitle>
  );
}

export function ResponsiveSheetFooter({
  children,
  className
}: ResponsiveSheetFooterProps) {
  const { isDesktop } = React.useContext(ResponsiveSheetContext);

  if (isDesktop) {
    return <DialogFooter className={className}>{children}</DialogFooter>;
  }

  return <DrawerFooter className={className}>{children}</DrawerFooter>;
}
