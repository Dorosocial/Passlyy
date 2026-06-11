import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { TopBar } from '@/components/layout/top-bar';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Flame, Target, BookOpen } from 'lucide-react';
import { formatDate, getReadinessBg, getReadinessLabel } from '@/lib/utils';

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: sessions } = await supabase
    .from('quiz_sessions')
    .select('*, study_sets(title)')
    .eq('user_id', user.id)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })
    .limit(20);

  const totalAnswered = sessions?.reduce((s, q) => s + q.total_answered, 0) ?? 0;
  const totalCorrect = sessions?.reduce((s, q) => s + q.score, 0) ?? 0;
  const overallReadiness = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const maxStreak = sessions?.reduce((m, s) => Math.max(m, s.max_streak ?? 0), 0) ?? 0;
  const sessionCount = sessions?.length ?? 0;

  return (
    <div>
      <TopBar title="Your progress" />

      <div className="px-4 pt-4 pb-6 space-y-4">
        {/* Overall readiness */}
        <Card className="bg-gradient-to-br from-brand-700 to-brand-800 text-white border-0">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-brand-200 text-xs font-semibold uppercase tracking-wide">
                Overall Readiness
              </p>
              <p className="text-4xl font-extrabold mt-1">{overallReadiness}%</p>
              <p className="text-brand-200 text-sm mt-0.5">{getReadinessLabel(overallReadiness)}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
          </div>
          <Progress value={overallReadiness} barClassName="bg-white" className="bg-white/20" />
          <p className="text-brand-200 text-xs mt-2">
            {totalCorrect} correct out of {totalAnswered} questions
          </p>
        </Card>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: BookOpen, label: 'Sessions', value: sessionCount, color: 'text-brand-700', bg: 'bg-brand-50' },
            { icon: Trophy, label: 'Correct', value: totalCorrect, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { icon: Flame, label: 'Best streak', value: maxStreak, color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <Card key={label} className={`${bg} border-0 text-center`}>
              <Icon className={`w-5 h-5 ${color} mx-auto mb-1`} />
              <p className={`text-xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </Card>
          ))}
        </div>

        {/* Recent sessions */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Recent sessions</h2>

          {!sessions || sessions.length === 0 ? (
            <Card className="text-center py-8 border-dashed">
              <Trophy className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-500 text-sm font-medium">No quiz sessions yet</p>
              <p className="text-gray-400 text-xs mt-1">
                Complete a quiz to start tracking your progress.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => {
                const pct = session.total_answered > 0
                  ? Math.round((session.score / session.total_answered) * 100)
                  : 0;
                return (
                  <Card key={session.id}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 mr-3">
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {(session.study_sets as { title: string } | null)?.title ?? 'Quiz'}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {formatDate(session.completed_at!)} ·{' '}
                          {session.question_count} questions
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`text-lg font-extrabold ${
                          pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-500'
                        }`}>
                          {pct}%
                        </p>
                        <p className="text-xs text-gray-400">
                          {session.score}/{session.total_answered}
                        </p>
                      </div>
                    </div>
                    <Progress
                      value={pct}
                      size="sm"
                      barClassName={getReadinessBg(pct)}
                    />
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
