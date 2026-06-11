'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, Zap, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SubscriptionTier } from '@/lib/types';

interface UpgradeBannerProps {
  requiredTier: 'pro' | 'premium';
  featureName: string;
  currentTier: SubscriptionTier;
  className?: string;
  dismissable?: boolean;
}

export default function UpgradeBanner({
  requiredTier,
  featureName,
  currentTier,
  className,
  dismissable = true,
}: UpgradeBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;
  if (currentTier === requiredTier || currentTier === 'premium') return null;

  const isPro = requiredTier === 'pro';
  const Icon = isPro ? Zap : Crown;

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-2xl border',
        isPro
          ? 'bg-brand-50 border-brand-200'
          : 'bg-amber-50 border-amber-200',
        className
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0',
          isPro ? 'bg-brand-100' : 'bg-amber-100'
        )}
      >
        <Icon className={cn('w-4 h-4', isPro ? 'text-brand-700' : 'text-amber-700')} />
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-bold', isPro ? 'text-brand-900' : 'text-amber-900')}>
          {featureName} is a {isPro ? 'Pro' : 'Premium'} feature
        </p>
        <Link
          href={`/upgrade?highlight=${requiredTier}`}
          className={cn(
            'text-xs font-semibold underline',
            isPro ? 'text-brand-700' : 'text-amber-700'
          )}
        >
          Upgrade for{' '}
          {isPro ? 'GH₵150/mo' : 'GH₵300/mo'}
        </Link>
      </div>

      {dismissable && (
        <button
          onClick={() => setDismissed(true)}
          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-black/5 flex-shrink-0"
          aria-label="Dismiss"
        >
          <X className="w-3.5 h-3.5 text-gray-500" />
        </button>
      )}
    </div>
  );
}
