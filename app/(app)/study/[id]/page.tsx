import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { TopBar } from '@/components/layout/top-bar';
import { Badge } from '@/components/ui/badge';
import BreakdownView from '@/components/study/breakdown-view';
import { Play, RefreshCw } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { StudyBreakdown } from '@/lib/types';

interface Props {
  params: { id: string };
}

export default async function StudyPage({ params }: Props) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: studySet } = await supabase
    .from('study_sets')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();

  if (!studySet) notFound();

  const { data: breakdown } = await supabase
    .from('study_breakdowns')
    .select('*')
    .eq('study_set_id', params.id)
    .single();

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar
        title={studySet.title}
        back="/dashboard"
        right={
          <Badge
            variant={
              studySet.status === 'ready'
                ? 'success'
                : studySet.status === 'processing'
                ? 'warning'
                : 'danger'
            }
          >
            {studySet.status === 'ready'
              ? 'Ready'
              : studySet.status === 'processing'
              ? 'Processing…'
              : 'Error'}
          </Badge>
        }
      />

      <div className="flex-1 px-4 pt-4 pb-32">
        {/* Meta */}
        <p className="text-xs text-gray-400 mb-4">
          Created {formatDate(studySet.created_at)} ·{' '}
          {studySet.source_type === 'topic'
            ? 'Topic search'
            : studySet.source_type === 'file'
            ? 'File upload'
            : studySet.source_type === 'camera'
            ? 'Camera capture'
            : 'Pasted text'}
        </p>

        {studySet.status === 'processing' && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-amber-600 animate-spin flex-shrink-0" />
            <div>
              <p className="font-semibold text-amber-900 text-sm">Generating your study set…</p>
              <p className="text-xs text-amber-700 mt-0.5">
                This takes about 15–30 seconds. Refresh the page shortly.
              </p>
            </div>
          </div>
        )}

        {studySet.status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
            <p className="font-semibold text-red-800 text-sm">Generation failed</p>
            <p className="text-xs text-red-700 mt-1">
              Something went wrong. Try creating a new study set.
            </p>
          </div>
        )}

        {studySet.status === 'ready' && breakdown && (
          <BreakdownView breakdown={breakdown as StudyBreakdown} />
        )}
      </div>

      {/* Start quiz — sticky bottom */}
      {studySet.status === 'ready' && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 pb-2">
          <Link href={`/quiz/${params.id}`}>
            <button className="w-full h-14 bg-brand-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 text-base shadow-lg shadow-brand-700/30 hover:bg-brand-800 transition-colors">
              <Play className="w-5 h-5" />
              Start quiz
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}
