'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, BookOpen, Zap, Tag, Map } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { StudyBreakdown, Concept } from '@/lib/types';

interface BreakdownViewProps {
  breakdown: StudyBreakdown;
}

export default function BreakdownView({ breakdown }: BreakdownViewProps) {
  const [expandedConcept, setExpandedConcept] = useState<number | null>(null);
  const [showFullSummary, setShowFullSummary] = useState(false);

  const summaryPreview = breakdown.summary.slice(0, 300);
  const summaryNeedsToggle = breakdown.summary.length > 300;

  return (
    <div className="space-y-4">
      {/* Summary */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-brand-700" />
          </div>
          <h2 className="font-bold text-gray-900">Summary</h2>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">
          {showFullSummary || !summaryNeedsToggle ? breakdown.summary : summaryPreview + '…'}
        </p>
        {summaryNeedsToggle && (
          <button
            onClick={() => setShowFullSummary(!showFullSummary)}
            className="mt-2 text-xs text-brand-700 font-semibold flex items-center gap-1"
          >
            {showFullSummary ? (
              <>
                Show less <ChevronUp className="w-3 h-3" />
              </>
            ) : (
              <>
                Read more <ChevronDown className="w-3 h-3" />
              </>
            )}
          </button>
        )}
      </Card>

      {/* Must remember */}
      {breakdown.must_remember.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              <Zap className="w-4 h-4 text-amber-600" />
            </div>
            <h2 className="font-bold text-gray-900">Must Remember</h2>
            <span className="text-xs text-gray-400 font-medium">
              {breakdown.must_remember.length} facts
            </span>
          </div>
          <div className="space-y-2">
            {breakdown.must_remember.map((item, i) => (
              <div
                key={i}
                className="bg-amber-50 border border-amber-200 rounded-2xl p-4"
              >
                <p className="text-sm font-semibold text-amber-900">{item.fact}</p>
                {item.context && (
                  <p className="text-xs text-amber-700 mt-1 leading-relaxed">{item.context}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key points */}
      {breakdown.key_points.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-emerald-600" />
            </div>
            <h2 className="font-bold text-gray-900">Key Points</h2>
            <span className="text-xs text-gray-400 font-medium">
              {breakdown.key_points.length}
            </span>
          </div>
          <ul className="space-y-2">
            {breakdown.key_points.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{point}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Concepts */}
      {breakdown.concepts.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center">
              <Map className="w-4 h-4 text-brand-700" />
            </div>
            <h2 className="font-bold text-gray-900">Concepts</h2>
          </div>
          <div className="space-y-2">
            {breakdown.concepts.map((concept: Concept, i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setExpandedConcept(expandedConcept === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="font-bold text-gray-900 text-sm">{concept.name}</span>
                  {expandedConcept === i ? (
                    <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {expandedConcept === i && (
                  <div className="px-4 pb-4 space-y-2 border-t border-gray-50 pt-3">
                    <p className="text-sm text-gray-700 leading-relaxed">{concept.definition}</p>
                    {concept.why_it_matters && (
                      <div className="bg-brand-50 rounded-xl p-3">
                        <p className="text-xs font-semibold text-brand-700 mb-1">Why it matters</p>
                        <p className="text-xs text-brand-800 leading-relaxed">
                          {concept.why_it_matters}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key terms */}
      {breakdown.key_terms.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
              <Tag className="w-4 h-4 text-indigo-600" />
            </div>
            <h2 className="font-bold text-gray-900">Key Terms</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {breakdown.key_terms.map((term, i) => (
              <div key={i} className={cn('py-3', i === 0 && 'pt-0')}>
                <p className="text-sm font-bold text-gray-900">{term.term}</p>
                <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{term.definition}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
