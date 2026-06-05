'use client';

import { useState } from 'react';
import { Flag, Loader2, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { ReportReason } from '@/gql/graphql';
import { REPORT_REASONS } from '@/features/tombstone/constants/reportReasons';
import { useReportTombstone } from '@/features/tombstone/hooks/useReportTombstone';

const CLOSE_DELAY_MS = 2000;

interface ReportButtonProps {
  tombstoneId: string;
  variant?: 'icon' | 'text';
}

export default function ReportButton({
  tombstoneId,
  variant = 'icon'
}: ReportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(
    null
  );
  const [description, setDescription] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { submit, fetching } = useReportTombstone();

  const handleSubmitClick = () => {
    if (!selectedReason) {
      toast.error('Please select a reason');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmedSubmit = async () => {
    if (!selectedReason) return;

    const result = await submit({
      tombstoneId,
      reason: selectedReason,
      description
    });

    if (!result.ok) {
      toast.error(result.error ?? 'Failed to submit report');
      return;
    }

    setIsSubmitted(true);
    toast.success('Report submitted');

    setTimeout(() => {
      setIsOpen(false);
      setIsSubmitted(false);
      setShowConfirm(false);
      setSelectedReason(null);
      setDescription('');
    }, CLOSE_DELAY_MS);
  };

  return (
    <>
      {/* Report Button */}
      {variant === 'icon' ? (
        <button
          onClick={() => setIsOpen(true)}
          className='flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-red-400 sm:h-9 sm:w-9'
          title='Report'
        >
          <Flag className='h-5 w-5 sm:h-4 sm:w-4' />
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className='flex items-center gap-2 text-sm text-zinc-500 hover:text-red-400'
        >
          <Flag className='h-4 w-4' />
          Report
        </button>
      )}

      {/* Modal */}
      {isOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4'>
          <div className='w-full max-w-md rounded-2xl bg-zinc-900 p-6'>
            {isSubmitted ? (
              // Success State
              <div className='py-8 text-center'>
                <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10'>
                  <CheckCircle className='h-8 w-8 text-green-500' />
                </div>
                <h3 className='text-lg font-semibold text-white'>
                  Report Submitted
                </h3>
                <p className='mt-2 text-sm text-zinc-400'>
                  Thank you for helping keep BuryIt safe.
                </p>
              </div>
            ) : showConfirm ? (
              // Confirmation State
              <div className='py-4 text-center'>
                <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10'>
                  <Flag className='h-8 w-8 text-amber-500' />
                </div>
                <h3 className='text-lg font-semibold text-white'>
                  Submit this report?
                </h3>
                <p className='mt-2 text-sm text-zinc-400'>
                  False reports may result in account restrictions.
                </p>
                <div className='mt-6 flex gap-3'>
                  <Button
                    variant='outline'
                    className='flex-1'
                    onClick={() => setShowConfirm(false)}
                  >
                    Go Back
                  </Button>
                  <Button
                    variant='primary'
                    className='flex-1 bg-red-600 hover:bg-red-700'
                    onClick={handleConfirmedSubmit}
                    disabled={fetching}
                  >
                    {fetching ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Submitting...
                      </>
                    ) : (
                      'Yes, Submit'
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className='mb-6 flex items-center justify-between'>
                  <h3 className='text-lg font-semibold text-white'>
                    Report Content
                  </h3>
                  <button
                    onClick={() => setIsOpen(false)}
                    className='rounded-full p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                  >
                    <X className='h-5 w-5' />
                  </button>
                </div>

                {/* Reason Selection */}
                <div className='mb-4'>
                  <p className='mb-3 text-sm text-zinc-400'>
                    Why are you reporting this?
                  </p>
                  <div className='space-y-2'>
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason.value}
                        onClick={() => setSelectedReason(reason.value)}
                        className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                          selectedReason === reason.value
                            ? 'border-purple-500 bg-purple-500/10 text-white'
                            : 'border-zinc-800 bg-zinc-800/50 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <span>{reason.emoji}</span>
                        <span className='text-sm'>{reason.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Additional Description */}
                <div className='mb-6'>
                  <label className='mb-2 block text-sm text-zinc-400'>
                    Additional details (optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder='Tell us more about the issue...'
                    rows={3}
                    className='w-full resize-none rounded-lg border border-zinc-800 bg-zinc-800/50 px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-zinc-600'
                  />
                </div>

                {/* Actions */}
                <div className='flex gap-3'>
                  <Button
                    variant='outline'
                    className='flex-1'
                    onClick={() => setIsOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant='primary'
                    className='flex-1 bg-red-600 hover:bg-red-700'
                    onClick={handleSubmitClick}
                    disabled={!selectedReason}
                  >
                    Submit Report
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
