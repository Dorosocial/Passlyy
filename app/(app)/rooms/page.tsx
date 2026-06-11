import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { TopBar } from '@/components/layout/top-bar';
import { Card } from '@/components/ui/card';
import { Users, Plus, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default async function RoomsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single();

  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'premium';

  return (
    <div>
      <TopBar title="Study Rooms" />

      <div className="px-4 pt-4 pb-8">
        {!isPro ? (
          <Card className="text-center py-10 border-brand-200 bg-brand-50">
            <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-7 h-7 text-brand-600" />
            </div>
            <h2 className="font-extrabold text-brand-900 text-lg mb-2">Study Rooms</h2>
            <p className="text-brand-700 text-sm max-w-xs mx-auto mb-1">
              Invite your coursemates, quiz together on the same material, and compete on a live
              leaderboard.
            </p>
            <p className="text-brand-500 text-xs mb-6">Available on Premium plan</p>
            <a
              href="/upgrade"
              className="inline-block bg-brand-700 text-white font-bold px-6 py-3 rounded-xl hover:bg-brand-800 transition-colors text-sm"
            >
              Upgrade to Premium — GH₵300/mo
            </a>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Create room CTA */}
            <Card className="border-dashed border-brand-200 bg-brand-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-brand-900">Host a study room</p>
                  <p className="text-xs text-brand-600 mt-0.5">
                    Share the code in your course WhatsApp group
                  </p>
                </div>
                <button className="flex items-center gap-1.5 bg-brand-700 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-brand-800 transition-colors">
                  <Plus className="w-4 h-4" />
                  New room
                </button>
              </div>
            </Card>

            {/* Join room */}
            <Card>
              <p className="font-bold text-gray-900 mb-3">Join a room</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter room code (e.g. AB3X7Q)"
                  className="flex-1 h-11 px-4 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 uppercase tracking-widest"
                  maxLength={6}
                />
                <button className="bg-brand-700 text-white font-bold px-4 py-2 rounded-xl hover:bg-brand-800 transition-colors text-sm flex-shrink-0">
                  Join
                </button>
              </div>
            </Card>

            {/* Empty state */}
            <Card className="text-center py-10 border-dashed">
              <Users className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-500 text-sm font-medium">No active rooms</p>
              <p className="text-gray-400 text-xs mt-1">
                Create a room and share the code with your coursemates.
              </p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
