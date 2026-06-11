'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TopBar } from '@/components/layout/top-bar';
import QuizEngine from '@/components/quiz/quiz-engine';
import { createClient } from '@/lib/supabase/client';
import type { Question, QuizAttempt } from '@/lib/types';

type QuizStyle = 'objective' | 'written' | 'mixed';
type QuestionCount = 10 | 20 | 30 | 50;

interface Props {
  params: { id: string };
}

type SetupPhase = 'setup' | 'loading' | 'quiz' | 'error';

export default function QuizPage({ params }: Props) {
  const [phase, setPhase] = useState<SetupPhase>('setup');
  const [questionCount, setQuestionCount] = useState<QuestionCount>(20);
  const [quizStyle, setQuizStyle] = useState<QuizStyle>('objective');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [studySetTitle, setStudySetTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('study_sets')
      .select('title')
      .eq('id', params.id)
      .single()
      .then(({ data }) => {
        if (data) setStudySetTitle(data.title);
      });
  }, [params.id]);

  async function startQuiz() {
    setPhase('loading');
    setError(null);

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studySetId: params.id,
          questionCount,
          quizStyle,
        }),
      });

      if (!res.ok) throw new Error('Failed to generate quiz');

      const data = await res.json();
      setQuestions(data.questions);
      setPhase('quiz');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz');
      setPhase('error');
    }
  }

  const handleComplete = useCallback(
    async (attempts: QuizAttempt[], score: number) => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('quiz_sessions').insert({
        user_id: user.id,
        study_set_id: params.id,
        question_count: questions.length,
        quiz_style: quizStyle,
        score,
        total_answered: attempts.length,
        completed_at: new Date().toISOString(),
      });
    },
    [params.id, questions.length, quizStyle]
  );

  if (phase === 'quiz' && questions.length > 0) {
    return (
      <div className="min-h-screen">
        <TopBar
          title={studySetTitle}
          back={`/study/${params.id}`}
        />
        <QuizEngine
          questions={questions}
          studySetId={params.id}
          studySetTitle={studySetTitle}
          onComplete={handleComplete}
        />
      </div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar title="Preparing quiz…" back={`/study/${params.id}`} />
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-700 rounded-full animate-spin mb-6" />
          <p className="font-bold text-gray-900 text-lg">Generating your quiz</p>
          <p className="text-gray-500 text-sm mt-2">
            Creating {questionCount} questions from your study material…
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="min-h-screen flex flex-col">
        <TopBar title="Quiz" back={`/study/${params.id}`} />
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <p className="text-4xl mb-4">😔</p>
          <p className="font-bold text-gray-900 text-lg">Quiz generation failed</p>
          <p className="text-gray-500 text-sm mt-2 mb-6">{error}</p>
          <button
            onClick={() => setPhase('setup')}
            className="bg-brand-700 text-white font-bold px-6 py-3 rounded-xl hover:bg-brand-800 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar title="Quiz setup" back={`/study/${params.id}`} />

      <div className="flex-1 px-4 pt-4 pb-8">
        <div className="mb-6">
          <h2 className="font-bold text-gray-900 mb-1">{studySetTitle}</h2>
          <p className="text-sm text-gray-500">Choose your quiz settings</p>
        </div>

        {/* Question count */}
        <div className="mb-6">
          <p className="text-sm font-bold text-gray-700 mb-3">Number of questions</p>
          <div className="grid grid-cols-4 gap-2">
            {([10, 20, 30, 50] as QuestionCount[]).map((n) => (
              <button
                key={n}
                onClick={() => setQuestionCount(n)}
                className={`py-3 rounded-xl text-sm font-bold transition-all ${
                  questionCount === n
                    ? 'bg-brand-700 text-white shadow-md shadow-brand-700/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Quiz style */}
        <div className="mb-8">
          <p className="text-sm font-bold text-gray-700 mb-3">Quiz style</p>
          <div className="space-y-2">
            {[
              {
                id: 'objective',
                label: 'Objective only',
                desc: 'Multiple choice and true/false questions',
              },
              {
                id: 'written',
                label: 'Written only',
                desc: 'Short answer and essay questions',
              },
              {
                id: 'mixed',
                label: 'Mixed format',
                desc: 'A combination — like most African university exams',
              },
            ].map(({ id, label, desc }) => (
              <button
                key={id}
                onClick={() => setQuizStyle(id as QuizStyle)}
                className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                  quizStyle === id
                    ? 'border-brand-700 bg-brand-50'
                    : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    quizStyle === id ? 'border-brand-700 bg-brand-700' : 'border-gray-300'
                  }`}
                >
                  {quizStyle === id && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <div>
                  <p className={`text-sm font-bold ${quizStyle === id ? 'text-brand-800' : 'text-gray-900'}`}>
                    {label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startQuiz}
          className="w-full h-14 bg-brand-700 text-white font-bold rounded-2xl text-base hover:bg-brand-800 transition-colors shadow-lg shadow-brand-700/25"
        >
          Start {questionCount}-question quiz
        </button>
      </div>
    </div>
  );
}
