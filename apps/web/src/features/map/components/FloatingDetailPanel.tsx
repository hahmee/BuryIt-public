'use client';

import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// =============================================================================
// Types
// =============================================================================

export interface FloatingDetailPanelProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Panel position - default bottom-left */
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  /** Panel width - default 380px */
  width?: number;
  /** Show close button - default true */
  showCloseButton?: boolean;
  /** Custom class name */
  className?: string;
}

// =============================================================================
// Position configs
// =============================================================================

const POSITION_CLASSES: Record<string, string> = {
  'bottom-left': 'top-4 bottom-4 left-4',
  'bottom-right': 'top-4 bottom-4 right-4',
  'top-left': 'top-4 bottom-4 left-4',
  'top-right': 'top-4 bottom-4 right-4'
};

const ANIMATION_VARIANTS = {
  'bottom-left': {
    initial: { opacity: 0, x: -20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -20, scale: 0.95 }
  },
  'bottom-right': {
    initial: { opacity: 0, x: 20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: 20, scale: 0.95 }
  },
  'top-left': {
    initial: { opacity: 0, x: -20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -20, scale: 0.95 }
  },
  'top-right': {
    initial: { opacity: 0, x: 20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: 20, scale: 0.95 }
  }
};

// =============================================================================
// Main Component
// =============================================================================

export function FloatingDetailPanel({
  isOpen,
  onClose,
  children,
  position = 'bottom-left',
  width = 380,
  showCloseButton = true,
  className = ''
}: FloatingDetailPanelProps) {
  const positionClass = POSITION_CLASSES[position];
  const animation = ANIMATION_VARIANTS[position];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={animation.initial}
          animate={animation.animate}
          exit={animation.exit}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`absolute z-20 ${positionClass} ${className}`}
          style={{ width }}
        >
          {/* Glassmorphism Card */}
          <div className='flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 shadow-2xl backdrop-blur-xl'>
            {/* Close button (floating top-right) */}
            {showCloseButton && (
              <button
                onClick={onClose}
                className='absolute top-3 right-3 z-10 rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white'
              >
                <X className='h-4 w-4' />
              </button>
            )}

            {/* Content */}
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default FloatingDetailPanel;
