import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic();

export async function POST(req: Request) {
  try {
    const { studySetId, questionCount = 20, quizStyle = 'objective' } = await req.json();
    if (!studySetId) {
      return NextResponse.json({ error: 'studySetId required' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: studySet } = await supabase
      .from('study_sets')
      .select('raw_content, title')
      .eq('id', studySetId)
      .eq('user_id', user.id)
      .single();

    if (!studySet) return NextResponse.json({ error: 'Study set not found' }, { status: 404 });

    const { data: breakdown } = await supabase
      .from('study_breakdowns')
      .select('summary, key_points, must_remember, key_terms')
      .eq('study_set_id', studySetId)
      .single();

    const materialContext = breakdown
      ? `Title: ${studySet.title}\n\nSummary: ${breakdown.summary}\n\nKey Points:\n${
          Array.isArray(breakdown.key_points)
            ? breakdown.key_points.join('\n')
            : ''
        }\n\nMust Remember:\n${
          Array.isArray(breakdown.must_remember)
            ? breakdown.must_remember.map((m: { fact: string }) => m.fact).join('\n')
            : ''
        }`
      : studySet.raw_content ?? studySet.title;

    const prompt = buildQuizPrompt(materialContext, questionCount, quizStyle);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';

    let rawQuestions: unknown[];
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      rawQuestions = JSON.parse(jsonMatch?.[0] ?? text);
    } catch {
      return NextResponse.json({ error: 'Failed to parse quiz questions' }, { status: 500 });
    }

    const questions = rawQuestions.map((q: unknown, i: number) => {
      const question = q as Record<string, unknown>;
      return {
        id: `q_${i}_${Date.now()}`,
        study_set_id: studySetId,
        question_type: question.question_type ?? 'mcq',
        question_text: question.question_text ?? '',
        options: question.options ?? null,
        correct_answer: question.correct_answer ?? '',
        explanation: question.explanation ?? '',
        difficulty: question.difficulty ?? 2,
      };
    });

    await supabase.from('questions').insert(
      questions.map((q) => ({
        study_set_id: q.study_set_id,
        question_type: q.question_type,
        question_text: q.question_text,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        difficulty: q.difficulty,
      }))
    );

    return NextResponse.json({ questions });
  } catch (err) {
    console.error('Quiz generation error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function buildQuizPrompt(
  material: string,
  count: number,
  style: string
): string {
  const styleInstruction =
    style === 'objective'
      ? 'Generate ONLY multiple choice (mcq) and true/false questions.'
      : style === 'written'
      ? 'Generate ONLY short_answer and essay questions.'
      : 'Mix of multiple choice (60%), true/false (20%), and short_answer (20%).';

  return `You are Passly's quiz engine for African university students.

${styleInstruction}

Generate exactly ${count} exam-style questions based on this study material:

${material}

Return a JSON array with this exact structure:
[
  {
    "question_type": "mcq" | "true_false" | "short_answer",
    "question_text": "the full question",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "correct_answer": "the full text of the correct option (must exactly match one of the options for mcq, or 'True' / 'False')",
    "explanation": "2-3 sentence explanation of why this is correct and the underlying concept",
    "difficulty": 1-5
  }
]

Rules:
- For true_false: options must be ["True", "False"], correct_answer must be "True" or "False"
- For short_answer: omit options field, correct_answer is a brief answer phrase
- Questions must directly test the study material — no invented facts
- MCQ distractors should be plausible, not obviously wrong
- Explanations must teach, not just confirm
- Mix difficulty: mostly 2-3, some 1 and 4
- Questions should mirror the style of African university examinations
- Return ONLY the JSON array, no other text`;
}
