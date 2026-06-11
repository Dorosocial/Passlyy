'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, ArrowRight, RotateCcw, Home, Zap, Shield, SkipForward, Flame } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { Question, QuizAttempt } from '@/lib/types';

interface QuizEngineProps {
  questions: Question[];
  studySetId: string;
  studySetTitle: string;
  onComplete: (attempts: QuizAttempt[], score: number) => void;
}

type Phase = 'question' | 'revealed' | 'results';

interface PowerUps {
  fiftyFifty: number;
  shield: number;
  skip: number;
}

export default function QuizEngine({
  questions,
  studySetId,
  studySetTitle,
  onComplete,
}: QuizEngineProps) {
  const [phase, setPhase] = useState<Phase>('question');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [powerUps, setPowerUps] = useState<PowerUps>({ fiftyFifty: 1, shield: 1, skip: 1 });
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [shieldActive, setShieldActive] = useState(false);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const router = useRouter();

  const current = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const isCorrect =
    selectedAnswer !== null &&
    selectedAnswer.toLowerCase() === current?.correct_answer.toLowerCase();

  const handleSelect = useCallback(
    (option: string) => {
      if (phase !== 'question') return;
      setSelectedAnswer(option);
      setPhase('revealed');

      const correct = option.toLowerCase() === current.correct_answer.toLowerCase();

      if (correct) {
        setScore((s) => s + 1);
        setStreak((s) => s + 1);
      } else {
        if (shieldActive) {
          setShieldActive(false);
        } else {
          setStreak(0);
        }
      }

      setAttempts((prev) => [
        ...prev,
        {
          questionId: current.id,
          questionText: current.question_text,
          selected: option,
          correct,
          correctAnswer: current.correct_answer,
          explanation: current.explanation,
        },
      ]);
    },
    [phase, current, shieldActive]
  );

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      setPhase('results');
      onComplete(attempts, score);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedAnswer(null);
    setEliminatedOptions([]);
    setPhase('question');
  }, [isLastQuestion, attempts, score, onComplete]);

  function useFiftyFifty() {
    if (powerUps.fiftyFifty <= 0 || !current.options) return;
    const wrongOptions = current.options.filter(
      (o) => o.toLowerCase() !== current.correct_answer.toLowerCase()
    );
    const toEliminate = wrongOptions.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminatedOptions(toEliminate);
    setPowerUps((p) => ({ ...p, fiftyFifty: p.fiftyFifty - 1 }));
  }

  function useShield() {
    if (powerUps.shield <= 0 || shieldActive) return;
    setShieldActive(true);
    setPowerUps((p) => ({ ...p, shield: p.shield - 1 }));
  }

  function useSkip() {
    if (powerUps.skip <= 0) return;
    setPowerUps((p) => ({ ...p, skip: p.skip - 1 }));
    setAttempts((prev) => [
      ...prev,
      {
        questionId: current.id,
        questionText: current.question_text,
        selected: '',
        correct: false,
        correctAnswer: current.correct_answer,
        explanation: current.explanation,
      },
    ]);
    handleNext();
  }

  if (phase === 'results') {
    const finalScore = score;
    const percent = Math.round((finalScore / questions.length) * 100);
    const correctAttempts = attempts.filter((a) => a.correct);
    const wrongAttempts = attempts.filter((a) => !a.correct);

    return (
      <div className="flex flex-col min-h-screen px-4 pt-6 pb-8">
        {/* Result header */}
        <div className="text-center mb-8">
          <div
            className={cn(
              'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl',
              percent >= 80
                ? 'bg-emerald-100'
                : percent >= 60
                ? 'bg-amber-100'
                : 'bg-red-50'
            )}
          >
            {percent >= 80 ? '🎉' : percent >= 60 ? '📚' : '💪'}
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">{percent}%</h1>
          <p className="text-gray-500 mt-1">
            {finalScore} of {questions.length} correct
          </p>
          <p className="font-semibold text-gray-700 mt-1 text-sm">
            {percent >= 80
              ? 'Outstanding! Keep this up.'
              : percent >= 60
              ? 'Good progress. A little more and you\'re ready.'
              : 'Review the material and try again.'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Correct', value: correctAttempts.length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Wrong', value: wrongAttempts.length, color: 'text-red-500', bg: 'bg-red-50' },
            { label: 'Best streak', value: `${Math.max(...attempts.map((_, i) => {
              let s = 0, max = 0;
              attempts.slice(0, i + 1).forEach(a => { a.correct ? max = Math.max(max, ++s) : s = 0; });
              return max;
            }), 0)}🔥`, color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-3 text-center`}>
              <p className={`text-xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Wrong answers review */}
        {wrongAttempts.length > 0 && (
          <div className="mb-6">
            <h2 className="font-bold text-gray-900 mb-3">Review incorrect answers</h2>
            <div className="space-y-3">
              {wrongAttempts.map((attempt, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
                  <p className="text-sm font-semibold text-gray-900 mb-2">
                    {attempt.questionText}
                  </p>
                  <div className="flex gap-2 mb-2">
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                      Your answer: {attempt.selected || 'Skipped'}
                    </span>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                      Correct: {attempt.correctAnswer}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">{attempt.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3 mt-auto">
          <button
            onClick={() => router.push(`/quiz/${studySetId}`)}
            className="w-full h-13 bg-brand-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-800 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Retake quiz
          </button>
          <button
            onClick={() => router.push(`/study/${studySetId}`)}
            className="w-full h-13 bg-gray-100 text-gray-700 font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
          >
            <Home className="w-5 h-5" />
            Back to study set
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen px-4 pt-4 pb-6">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400 font-medium">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-1">
            <Flame className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-amber-600">{streak}</span>
          </div>
        </div>
        <Progress value={currentIndex + 1} max={questions.length} />
      </div>

      {/* Powerups */}
      <div className="flex gap-2 mb-4">
        {[
          {
            id: 'fiftyFifty',
            label: '50/50',
            icon: Zap,
            count: powerUps.fiftyFifty,
            action: useFiftyFifty,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            disabled: phase !== 'question' || powerUps.fiftyFifty <= 0 || !current.options,
          },
          {
            id: 'shield',
            label: 'Shield',
            icon: Shield,
            count: powerUps.shield,
            action: useShield,
            color: shieldActive ? 'text-brand-700' : 'text-indigo-600',
            bg: shieldActive ? 'bg-brand-100' : 'bg-indigo-50',
            disabled: phase !== 'question' || (powerUps.shield <= 0 && !shieldActive),
          },
          {
            id: 'skip',
            label: 'Skip',
            icon: SkipForward,
            count: powerUps.skip,
            action: useSkip,
            color: 'text-gray-600',
            bg: 'bg-gray-100',
            disabled: phase !== 'question' || powerUps.skip <= 0,
          },
        ].map(({ id, label, icon: Icon, count, action, color, bg, disabled }) => (
          <button
            key={id}
            onClick={action}
            disabled={disabled}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all',
              !disabled ? `${bg} ${color}` : 'bg-gray-50 text-gray-300 cursor-not-allowed'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label} {count > 0 ? `(${count})` : ''}
          </button>
        ))}
      </div>

      {/* Question */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm mb-4">
        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">
          {current.question_type === 'mcq'
            ? 'Multiple Choice'
            : current.question_type === 'true_false'
            ? 'True or False'
            : 'Short Answer'}
        </p>
        <p className="text-base font-semibold text-gray-900 leading-snug">
          {current.question_text}
        </p>
      </div>

      {/* Options */}
      {current.options && (
        <div className="space-y-2 flex-1">
          {current.options.map((option, i) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption =
              phase === 'revealed' &&
              option.toLowerCase() === current.correct_answer.toLowerCase();
            const isWrongSelected = isSelected && !isCorrect;
            const isEliminated = eliminatedOptions.includes(option);

            return (
              <button
                key={i}
                onClick={() => handleSelect(option)}
                disabled={phase === 'revealed' || isEliminated}
                className={cn(
                  'w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200',
                  isEliminated && 'answer-eliminated',
                  phase === 'question' && !isEliminated
                    ? 'border-gray-100 bg-white hover:border-brand-300 hover:bg-brand-50 active:scale-[0.98]'
                    : '',
                  isCorrectOption && 'border-emerald-500 bg-emerald-50',
                  isWrongSelected && 'border-red-400 bg-red-50',
                  isSelected && isCorrect && 'border-emerald-500 bg-emerald-50'
                )}
              >
                <div
                  className={cn(
                    'w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 text-xs font-bold',
                    isCorrectOption
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : isWrongSelected
                      ? 'border-red-400 bg-red-400 text-white'
                      : 'border-gray-200 text-gray-500'
                  )}
                >
                  {isCorrectOption ? (
                    <Check className="w-4 h-4" />
                  ) : isWrongSelected ? (
                    <X className="w-4 h-4" />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </div>
                <span
                  className={cn(
                    'text-sm font-medium',
                    isCorrectOption ? 'text-emerald-800' : isWrongSelected ? 'text-red-700' : 'text-gray-800'
                  )}
                >
                  {option}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      {phase === 'revealed' && (
        <div
          className={cn(
            'mt-4 rounded-2xl p-4 border',
            isCorrect
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            {isCorrect ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-bold text-emerald-800">Correct!</span>
                {streak > 1 && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                    {streak} 🔥
                  </span>
                )}
              </>
            ) : (
              <>
                <X className="w-4 h-4 text-red-500" />
                <span className="text-sm font-bold text-red-700">
                  {shieldActive ? 'Shield used!' : 'Incorrect'}
                </span>
                <span className="text-xs text-gray-500 ml-auto">
                  Answer: {current.correct_answer}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{current.explanation}</p>
        </div>
      )}

      {/* Continue button */}
      {phase === 'revealed' && (
        <button
          onClick={handleNext}
          className="mt-4 w-full h-13 bg-brand-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-brand-800 transition-colors"
        >
          {isLastQuestion ? 'See results' : 'Continue'}
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
