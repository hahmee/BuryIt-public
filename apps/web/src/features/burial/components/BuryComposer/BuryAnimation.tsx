'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import Image from 'next/image';

/**
 * Simple burial loading animation
 * Shows: Burying... → Buried! → redirect
 */
export function BuryAnimation() {
  const [phase, setPhase] = useState<'burying' | 'done'>('burying');

  useEffect(() => {
    const timer = setTimeout(() => setPhase('done'), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      className='fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0a]'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <AnimatePresence mode='wait'>
        {phase === 'burying' ? (
          <motion.div
            key='burying'
            className='flex flex-col items-center'
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* Tomb image */}
            <motion.div
              className='mb-6'
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Image
                src='/assets/grave_icons/tomb.png'
                alt='Tomb'
                width={80}
                height={80}
                className='drop-shadow-lg'
              />
            </motion.div>

            {/* Loading spinner + text */}
            <div className='flex items-center gap-3'>
              <div className='h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-white' />
              <span className='text-lg text-zinc-400'>Burying...</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key='done'
            className='flex flex-col items-center'
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {/* Checkmark icon */}
            <motion.div
              className='mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500'
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <Check className='h-8 w-8 text-white' strokeWidth={3} />
            </motion.div>

            <span className='text-xl font-medium text-white'>Buried!</span>
            <span className='mt-1 text-sm text-zinc-500'>R.I.P.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
