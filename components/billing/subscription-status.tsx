'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crown, Zap, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { SubscriptionTier } from '@/lib/types';

interface Subscription {
  plan: string;
  status: string;
  expires_at: string;
}

interface SubscriptionStatusProps {
  tier: SubscriptionTier;
  subscription?: Subscription | null;
}

const TIER_CONFIG = {
  free: {
    label: 'Free',
    icon: null,
    badgeVariant: 'default' as const,
    color: 'text-gray-600',
    bg: 'bg-gray-50',
    border: 'border-gray-200',
  },
  pro: {
    label: 'Pro',
    icon: Zap,
    badgeVariant: 'brand' as const,
    color: 'text-brand-700',
    bg: 'bg-brand-50',
    border: 'border-brand-200',
  },
  premium: {
    label: 'Premium',
    icon: Crown,
    badgeVariant: 'warning' as const,
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
};

export default function SubscriptionStatus({ tier, subscription }: SubscriptionStatusProps) {
  const [loading, setLoading] = useState<'pro' | 'premium' | null>(null);
  const router = useRouter();
  const config = TIER_CONFIG[tier];
  const Icon = config.icon;

  const expiresAt = subscription?.expires_at ? new Date(subscription.expires_at) : null;
  const daysLeft = expiresAt
    ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const isExpiringSoon = daysLeft !== null && daysLeft <= 7 && daysLeft > 0;
  const isExpired = daysLeft !== null && daysLeft <= 0;

  async function handleUpgrade(plan: 'pro' | 'premium') {
    setLoading(plan);
    try {
      const res = await fetch('/api/billing/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error(data.error ?? 'Failed to start payment');
      }
    } catch (err) {
      console.error(err);
      setLoading(null);
    }
  }

  return (
    <Card className={cn('border-2', config.border, config.bg)}>
      {/* Current plan */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && <Icon className={cn('w-5 h-5', config.color)} />}
          <span className={cn('font-extrabold text-lg', config.color)}>{config.label}</span>
          <Badge variant={config.badgeVariant}>Current plan</Badge>
        </div>
      </div>

      {/* Expiry */}
      {tier !== 'free' && expiresAt && (
        <div
          className={cn(
            'flex items-center gap-2 text-sm mb-4 p-2.5 rounded-xl',
            isExpired
              ? 'bg-red-50 text-red-700'
              : isExpiringSoon
              ? 'bg-amber-50 text-amber-700'
              : 'bg-white/50 text-gray-600'
          )}
        >
          {isExpired || isExpiringSoon ? (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>
            {isExpired
              ? 'Subscription expired'
              : isExpiringSoon
              ? `Renews in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`
              : `Active until ${expiresAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
          </span>
        </div>
      )}

      {/* Upgrade CTAs */}
      {tier === 'free' && (
        <div className="space-y-2">
          <button
            onClick={() => handleUpgrade('pro')}
            disabled={loading !== null}
            className="w-full flex items-center justify-between px-4 py-3 bg-brand-700 text-white rounded-xl hover:bg-brand-800 transition-colors disabled:opacity-60 text-sm font-bold"
          >
            <span>Upgrade to Pro — GH₵150/mo</span>
            {loading === 'pro' ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => handleUpgrade('premium')}
            disabled={loading !== null}
            className="w-full flex items-center justify-between px-4 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors disabled:opacity-60 text-sm font-bold"
          >
            <span>Upgrade to Premium — GH₵300/mo</span>
            {loading === 'premium' ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Crown className="w-4 h-4" />
            )}
          </button>
        </div>
      )}

      {tier === 'pro' && (
        <button
          onClick={() => handleUpgrade('premium')}
          disabled={loading !== null}
          className="w-full flex items-center justify-between px-4 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors disabled:opacity-60 text-sm font-bold"
        >
          <span>Upgrade to Premium — GH₵300/mo</span>
          {loading === 'premium' ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Crown className="w-4 h-4" />
          )}
        </button>
      )}

      {(tier === 'premium' || (tier === 'pro' && isExpired)) && (
        <button
          onClick={() => handleUpgrade(tier === 'premium' ? 'premium' : 'pro')}
          disabled={loading !== null}
          className={cn(
            'w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors disabled:opacity-60 text-sm font-bold',
            isExpired
              ? 'bg-brand-700 text-white hover:bg-brand-800'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
          )}
        >
          <span>{isExpired ? 'Renew subscription' : 'Renew early'}</span>
          {loading ? (
            <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
          ) : (
            <ArrowRight className="w-4 h-4" />
          )}
        </button>
      )}
    </Card>
  );
}
