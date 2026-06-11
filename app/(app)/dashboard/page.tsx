import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Plus, BookOpen, Clock, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, truncate, getReadinessLabel, getReadinessBg } from '@/lib/utils';
import type { StudySet } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single();

  const { data: studySets } = await supabase
    .from('study_sets')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(10);

  const { data: recentSessions } = await supabase
    .from('quiz_sessions')
    .select('*, study_sets(title)')
    .eq('user_id', user!.id)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })
    .limit(3);

  const firstName = profile?.display_name?.split(' ')[0] ?? 'there';

  const totalScore = recentSessions?.reduce((sum, s) => sum + s.score, 0) ?? 0;
  const totalAnswered = recentSessions?.reduce((sum, s) => sum + s.total_answered, 0) ?? 0;
  const readiness = totalAnswered > 0 ? Math.round((totalScore / totalAnswered) * 100) : 0;

  return (
    <div className="px-4 pt-6 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500">Good {getGreeting()},</p>
          <h1 className="text-2xl font-extrabold text-gray-900">{firstName} 👋</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
          <span className="text-brand-700 font-bold text-sm">
            {firstName.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>

      {/* Readiness score card */}
      {totalAnswered > 0 ? (
        <Card className="mb-6 bg-gradient-to-br from-brand-700 to-brand-800 border-0 text-white">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-brand-200 text-xs font-semibold uppercase tracking-wide">
                Readiness Score
              </p>
              <p className="text-3xl font-extrabold mt-0.5">{readiness}%</p>
              <p className="text-brand-200 text-sm">{getReadinessLabel(readiness)}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <Zap className="w-6 h-6 text-amber-300" />
            </div>
          </div>
          <Progress
            value={readiness}
            barClassName="bg-white"
            className="bg-white/20"
          />
          <p className="text-brand-200 text-xs mt-2">
            Based on {totalAnswered} questions answered
          </p>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed border-brand-200 bg-brand-50">
          <div className="text-center py-2">
            <p className="font-bold text-brand-800 mb-1">Start your first study session</p>
            <p className="text-brand-600 text-sm">
              Upload notes or paste text to get your readiness score.
            </p>
          </div>
        </Card>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Link href="/study/new">
          <Card className="flex items-center gap-3 hover:border-brand-200 hover:bg-brand-50 transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center flex-shrink-0">
              <Plus className="w-5 h-5 text-brand-700" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">New Study</p>
              <p className="text-xs text-gray-400">Upload material</p>
            </div>
          </Card>
        </Link>

        <Link href="/rooms">
          <Card className="flex items-center gap-3 hover:border-emerald-200 hover:bg-emerald-50 transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Study Room</p>
              <p className="text-xs text-gray-400">With friends</p>
            </div>
          </Card>
        </Link>
      </div>

      {/* Recent study sets */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-900">Your study sets</h2>
          <Link href="/study/new" className="text-xs text-brand-700 font-semibold">
            + New
          </Link>
        </div>

        {!studySets || studySets.length === 0 ? (
          <Card className="text-center py-8 border-dashed">
            <BookOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm font-medium">No study sets yet</p>
            <p className="text-gray-400 text-xs mt-1">
              Paste your notes or upload a file to get started.
            </p>
            <Link
              href="/study/new"
              className="inline-block mt-4 bg-brand-700 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-brand-800 transition-colors"
            >
              Create first study set
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {(studySets as StudySet[]).map((set) => (
              <Link key={set.id} href={`/study/${set.id}`}>
                <Card className="hover:border-gray-200 hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <BookOpen className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">{set.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant={
                            set.status === 'ready'
                              ? 'success'
                              : set.status === 'processing'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {set.status === 'ready'
                            ? 'Ready'
                            : set.status === 'processing'
                            ? 'Processing…'
                            : 'Error'}
                        </Badge>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(set.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
