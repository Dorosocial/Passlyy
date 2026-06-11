'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Check, Crown, Zap, ArrowRight, Smartphone, CreditCard, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { SubscriptionTier } from '@/lib/types';

const PLANS = [
  {
    id: 'free' as const,
    name: 'Free',
    price: 'GH₵0',
    period: 'forever',
    icon: null,
    features: [
      '5 study sets per month',
      'Full AI material breakdown',
      'Basic quiz (session only)',
      'Share study cards',
    ],
    unavailable: [
      'Quiz history & progress tracking',
      'Spaced repetition',
      'Offline mode',
      'Voice mode',
      'AI tutor chat',
      'Study rooms',
      'Past questions bank',
    ],
  },
  {
    id: 'pro' as const,
    name: 'Pro',
    price: 'GH₵150',
    period: 'per month',
    icon: Zap,
    highlight: true,
    features: [
      'Unlimited study sets',
      'Full quiz history & progress tracking',
      'Spaced repetition',
      'Offline mode',
      'Voice mode',
      'AI tutor chat',
      'Personalised cram plan',
    ],
  },
  {
    id: 'premium' as const,
    name: 'Premium',
    price: 'GH₵300',
    period: 'per month',
    icon: Crown,
    features: [
      'Everything in Pro',
      'Study rooms (live multiplayer)',
      'Shared course library',
      'Past questions bank',
      'Priority generation speed',
      'Early access to new features',
    ],
  },
];

function UpgradePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [userTier, setUserTier] = useState<SubscriptionTier | null>(null);
  const [authed, setAuthed] = useState<boolean | null>(null);

  const errorParam = searchParams.get('error');
  const highlight = searchParams.get('highlight');

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        setAuthed(false);
        return;
      }
      setAuthed(true);
      const { data } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single();
      setUserTier((data?.subscription_tier as SubscriptionTier) ?? 'free');
    });
  }, []);

  const errorMessages: Record<string, string> = {
    payment_failed: 'Payment was not completed. No charge was made.',
    missing_reference: 'Something went wrong with the payment link. Please try again.',
    verification_failed: 'We could not verify your payment. Please contact support if money was charged.',
    invalid_metadata: 'Invalid payment session. Please try again.',
  };

  async function handleUpgrade(plan: 'pro' | 'premium') {
    if (!authed) {
      router.push(`/signup?redirect=/upgrade&plan=${plan}`);
      return;
    }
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
    } catch {
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-700 flex items-center justify-center">
            <span className="text-white font-extrabold text-xs">P</span>
          </div>
          <span className="font-extrabold text-gray-900">Passly</span>
        </Link>
        {authed && (
          <Link href="/dashboard" className="text-sm text-brand-700 font-semibold">
            Go to app
          </Link>
        )}
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Error state */}
        {errorParam && errorMessages[errorParam] && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-3 items-start">
            <Shield className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{errorMessages[errorParam]}</p>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">
            Choose your plan
          </h1>
          <p className="text-gray-500">
            Pay with Mobile Money, card, or bank transfer. Cancel anytime.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrentPlan = userTier === plan.id;
            const isHighlighted = plan.highlight || highlight === plan.id;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl border-2 p-5 flex flex-col ${
                  isHighlighted
                    ? 'border-brand-700 bg-brand-700 text-white shadow-xl shadow-brand-700/20'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 ${isHighlighted ? 'text-brand-200' : 'text-brand-700'}`}
                    />
                  )}
                  <h2
                    className={`font-extrabold text-lg ${
                      isHighlighted ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {plan.name}
                  </h2>
                  {isHighlighted && (
                    <span className="ml-auto text-[10px] font-bold text-brand-200 uppercase tracking-widest">
                      Popular
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1 mb-4">
                  <span
                    className={`text-3xl font-extrabold ${
                      isHighlighted ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ${
                      isHighlighted ? 'text-brand-200' : 'text-gray-500'
                    }`}
                  >
                    {plan.period}
                  </span>
                </div>

                <ul className="space-y-1.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                          isHighlighted ? 'text-brand-200' : 'text-emerald-500'
                        }`}
                      />
                      <span
                        className={`text-sm ${
                          isHighlighted ? 'text-brand-100' : 'text-gray-700'
                        }`}
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                  {'unavailable' in plan &&
                    (plan.unavailable ?? []).map((f) => (
                      <li key={f} className="flex items-start gap-2 opacity-40">
                        <span className="w-4 flex-shrink-0 text-center text-xs mt-0.5">–</span>
                        <span className="text-sm text-gray-500 line-through">{f}</span>
                      </li>
                    ))}
                </ul>

                {plan.id === 'free' ? (
                  <Link
                    href={authed ? '/dashboard' : '/signup'}
                    className="block text-center py-3 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors"
                  >
                    {authed ? 'Continue on free' : 'Sign up free'}
                  </Link>
                ) : isCurrentPlan ? (
                  <div className="text-center py-3 rounded-xl bg-white/20 text-sm font-bold text-white/80">
                    Current plan
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.id as 'pro' | 'premium')}
                    disabled={loading !== null}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-colors disabled:opacity-60 ${
                      isHighlighted
                        ? 'bg-white text-brand-700 hover:bg-brand-50'
                        : 'bg-brand-700 text-white hover:bg-brand-800'
                    }`}
                  >
                    {loading === plan.id ? (
                      <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                    ) : (
                      <>
                        Upgrade to {plan.name}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Trust signals */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            Mobile Money supported
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Card payments via Paystack
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Cancel anytime
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UpgradePage() {
  return (
    <Suspense>
      <UpgradePageContent />
    </Suspense>
  );
}
