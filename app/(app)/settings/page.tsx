import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/layout/top-bar';
import { Card } from '@/components/ui/card';
import SubscriptionStatus from '@/components/billing/subscription-status';
import SignOutButton from '@/components/layout/sign-out-button';
import SuccessBanner from '@/components/billing/success-banner';
import { User, GraduationCap } from 'lucide-react';
import type { SubscriptionTier } from '@/lib/types';

interface Props {
  searchParams: { success?: string; plan?: string };
}

export default async function SettingsPage({ searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: profile }, { data: subscription }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('expires_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const tier = (profile?.subscription_tier ?? 'free') as SubscriptionTier;
  const justSubscribed = searchParams.success === 'subscribed';
  const newPlan = searchParams.plan;

  return (
    <div>
      <TopBar title="Settings" back="/dashboard" />

      <div className="px-4 pt-4 pb-8 space-y-4">
        {justSubscribed && newPlan && (
          <SuccessBanner plan={newPlan} />
        )}

        {/* Profile */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center">
              <User className="w-4 h-4 text-brand-700" />
            </div>
            <h2 className="font-bold text-gray-900">Account</h2>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">
                Name
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {profile?.display_name ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">
                Email
              </p>
              <p className="text-sm text-gray-700">{profile?.email ?? user.email}</p>
            </div>
            {profile?.university && (
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">
                  University
                </p>
                <p className="text-sm text-gray-700">{profile.university}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Subscription */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-amber-700" />
            </div>
            <h2 className="font-bold text-gray-900">Subscription</h2>
          </div>

          <SubscriptionStatus tier={tier} subscription={subscription} />
        </Card>

        {/* Sign out */}
        <SignOutButton />
      </div>
    </div>
  );
}
