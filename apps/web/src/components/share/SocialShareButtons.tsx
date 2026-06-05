'use client';

import { Twitter, MessageCircle, Facebook, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Reddit icon component
function RedditIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' className={className} fill='currentColor'>
      <path d='M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z' />
    </svg>
  );
}

export interface ShareHandlers {
  onTwitter: () => void;
  onFacebook: () => void;
  onWhatsApp: () => void;
  onTelegram: () => void;
  onReddit: () => void;
}

interface SocialShareButtonsProps {
  handlers: ShareHandlers;
  size?: 'sm' | 'md';
  showLabels?: boolean;
}

const shareButtonsConfig = [
  { key: 'twitter', icon: Twitter, label: 'X', color: 'bg-black text-white' },
  {
    key: 'facebook',
    icon: Facebook,
    label: 'Facebook',
    color: 'bg-[#1877F2] text-white'
  },
  {
    key: 'whatsapp',
    icon: MessageCircle,
    label: 'WhatsApp',
    color: 'bg-[#25D366] text-white'
  },
  {
    key: 'telegram',
    icon: Send,
    label: 'Telegram',
    color: 'bg-[#0088cc] text-white'
  },
  {
    key: 'reddit',
    icon: RedditIcon,
    label: 'Reddit',
    color: 'bg-[#FF4500] text-white'
  }
] as const;

export function SocialShareButtons({
  handlers,
  size = 'md',
  showLabels = false
}: SocialShareButtonsProps) {
  const buttonSize = size === 'sm' ? 'social-sm' : 'social-md';
  const iconClasses = size === 'sm' ? 'size-5' : 'size-6';
  const gap = size === 'sm' ? 'gap-3' : 'gap-4';

  const handlerMap: Record<string, () => void> = {
    twitter: handlers.onTwitter,
    facebook: handlers.onFacebook,
    whatsapp: handlers.onWhatsApp,
    telegram: handlers.onTelegram,
    reddit: handlers.onReddit
  };

  return (
    <div className='flex flex-col items-center'>
      <div className={`flex justify-center ${gap}`}>
        {shareButtonsConfig.map((btn) => (
          <Button
            key={btn.key}
            variant='social'
            size={buttonSize}
            onClick={handlerMap[btn.key]}
            className={btn.color}
            title={btn.label}
          >
            <btn.icon className={iconClasses} />
          </Button>
        ))}
      </div>
      {showLabels && (
        <div className={`mt-2 flex justify-center ${gap}`}>
          {shareButtonsConfig.map((btn) => (
            <span
              key={btn.key}
              className={`${size === 'sm' ? 'w-11' : 'w-14'} text-center text-xs text-zinc-500`}
            >
              {btn.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
