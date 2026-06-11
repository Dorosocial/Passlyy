'use client';

import { useState } from 'react';
import { CheckCircle, X } from 'lucide-react';

interface SuccessBannerProps {
  plan: string;
}

export default function SuccessBanner({ plan }: SuccessBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const planName = plan.charAt(0).toUpperCase() + plan.slice(1);

  return (
    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
      <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-bold text-emerald-900">
          Welcome to {planName}!
        </p>
        <p className="text-xs text-emerald-700 mt-0.5">
          Your subscription is active. All {planName} features are unlocked.
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-emerald-100 flex-shrink-0"
      >
        <X className="w-3.5 h-3.5 text-emerald-700" />
      </button>
    </div>
  );
}
