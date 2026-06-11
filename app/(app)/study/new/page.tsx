'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { TopBar } from '@/components/layout/top-bar';
import { FileText, Type, Camera, Search, Upload, ArrowRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { SourceType } from '@/lib/types';

type Tab = 'text' | 'file' | 'camera' | 'topic';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'text', label: 'Paste text', icon: Type },
  { id: 'file', label: 'Upload file', icon: Upload },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'topic', label: 'Topic', icon: Search },
];

const POPULAR_TOPICS = [
  'Krebs Cycle',
  'Law of Contract',
  'Photosynthesis',
  'Macroeconomics',
  'Newton\'s Laws',
  'Cell Division',
  'Constitutional Law',
  'Thermodynamics',
];

export default function NewStudyPage() {
  const [tab, setTab] = useState<Tab>('text');
  const [text, setText] = useState('');
  const [topic, setTopic] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const hasContent =
    (tab === 'text' && text.trim().length > 50) ||
    (tab === 'file' && file !== null) ||
    (tab === 'camera' && file !== null) ||
    (tab === 'topic' && topic.trim().length > 2);

  async function handleGenerate() {
    if (!hasContent) return;
    setGenerating(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      let rawContent = '';
      let sourceType: SourceType = tab;

      if (tab === 'text') {
        rawContent = text;
      } else if (tab === 'topic') {
        rawContent = topic;
      } else if ((tab === 'file' || tab === 'camera') && file) {
        rawContent = await readFileAsText(file);
      }

      const inferredTitle =
        title.trim() ||
        (tab === 'topic' ? topic : rawContent.slice(0, 60).trim() + '…');

      const { data: studySet, error: insertError } = await supabase
        .from('study_sets')
        .insert({
          user_id: user.id,
          title: inferredTitle,
          source_type: sourceType,
          raw_content: rawContent,
          status: 'processing',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const res = await fetch('/api/study/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studySetId: studySet.id }),
      });

      if (!res.ok) throw new Error('Generation failed');

      router.push(`/study/${studySet.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setGenerating(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar title="New study set" back="/dashboard" />

      <div className="flex-1 px-4 pt-4 pb-6">
        {/* Optional title */}
        <div className="mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional — we'll generate one)"
            className="w-full h-11 px-4 bg-gray-100 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 border border-transparent transition-all"
          />
        </div>

        {/* Source tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 mb-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                'flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl text-xs font-semibold transition-all',
                tab === id
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden xs:block">{label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'text' && (
          <div className="space-y-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your lecture notes, WhatsApp group notes, textbook chapter, or any study material here…

Minimum 50 characters to generate."
              rows={12}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 resize-none leading-relaxed"
            />
            <p className="text-xs text-gray-400 text-right">{text.length} characters</p>
          </div>
        )}

        {(tab === 'file' || tab === 'camera') && (
          <div>
            {!file ? (
              <button
                onClick={() =>
                  tab === 'camera' ? cameraRef.current?.click() : fileRef.current?.click()
                }
                className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-10 flex flex-col items-center gap-3 hover:border-brand-300 hover:bg-brand-50 transition-all"
              >
                {tab === 'camera' ? (
                  <Camera className="w-10 h-10 text-gray-300" />
                ) : (
                  <Upload className="w-10 h-10 text-gray-300" />
                )}
                <div className="text-center">
                  <p className="font-semibold text-gray-700 text-sm">
                    {tab === 'camera' ? 'Open camera' : 'Choose a file'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {tab === 'camera'
                      ? 'Photograph your notes or textbook'
                      : 'PDF, image, Word doc, or plain text'}
                  </p>
                </div>
              </button>
            ) : (
              <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 flex items-center gap-3">
                <FileText className="w-8 h-8 text-brand-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="w-8 h-8 rounded-lg hover:bg-brand-100 flex items-center justify-center flex-shrink-0"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
        )}

        {tab === 'topic' && (
          <div className="space-y-4">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Krebs Cycle, Law of Contract, Macroeconomics…"
              className="w-full h-12 px-4 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">
                Popular topics
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className={cn(
                      'text-xs font-medium px-3 py-1.5 rounded-full border transition-colors',
                      topic === t
                        ? 'bg-brand-700 text-white border-brand-700'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-brand-300'
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Generate CTA — sticky bottom */}
      <div className="sticky bottom-20 px-4 pb-2">
        <button
          onClick={handleGenerate}
          disabled={!hasContent || generating}
          className={cn(
            'w-full h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-lg',
            hasContent && !generating
              ? 'bg-brand-700 text-white hover:bg-brand-800 shadow-brand-700/30'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
          )}
        >
          {generating ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating your study set…
            </>
          ) : (
            <>
              Generate study set <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
