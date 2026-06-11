import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic();

export async function POST(req: Request) {
  try {
    const { studySetId } = await req.json();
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
      .select('*')
      .eq('id', studySetId)
      .eq('user_id', user.id)
      .single();

    if (!studySet) return NextResponse.json({ error: 'Study set not found' }, { status: 404 });

    const prompt = buildBreakdownPrompt(studySet.raw_content ?? '', studySet.source_type);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';

    let breakdown: Record<string, unknown>;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      breakdown = JSON.parse(jsonMatch?.[0] ?? text);
    } catch {
      await supabase
        .from('study_sets')
        .update({ status: 'error' })
        .eq('id', studySetId);
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    const title =
      typeof breakdown.title === 'string' ? breakdown.title : studySet.title;

    await supabase
      .from('study_breakdowns')
      .upsert({
        study_set_id: studySetId,
        summary: breakdown.summary ?? '',
        key_points: breakdown.key_points ?? [],
        must_remember: breakdown.must_remember ?? [],
        concepts: breakdown.concepts ?? [],
        key_terms: breakdown.key_terms ?? [],
        topic_map: breakdown.topic_map ?? [],
      });

    await supabase
      .from('study_sets')
      .update({ status: 'ready', title })
      .eq('id', studySetId);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Study generation error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function buildBreakdownPrompt(content: string, sourceType: string): string {
  const context =
    sourceType === 'topic'
      ? `The student typed this topic name and wants a complete study set generated from your knowledge: "${content}"`
      : `The student provided the following study material (${sourceType}):\n\n${content}`;

  return `You are Passly's AI study engine, built for African university students. ${context}

Generate a comprehensive study breakdown as a JSON object with this exact structure:
{
  "title": "concise, descriptive title (max 60 characters)",
  "summary": "3-4 paragraph plain-language summary that a student can actually understand and learn from",
  "key_points": ["complete, meaningful point 1", "point 2", ...] (10-15 items),
  "must_remember": [
    {"fact": "critical fact to memorise", "context": "why this matters or how to apply it"}
  ] (5-8 items),
  "concepts": [
    {"name": "concept name", "definition": "clear definition in plain language", "why_it_matters": "practical importance or application"}
  ] (6-10 items),
  "key_terms": [
    {"term": "term", "definition": "clean, precise definition"}
  ] (8-12 items),
  "topic_map": [
    {"id": "unique_id", "label": "topic label", "connections": ["other_id"]}
  ] (6-10 nodes)
}

Rules:
- Write for a university student, not an expert — clear, not dumbed down
- Key points must be COMPLETE sentences with real content, not vague headers
- Must-remember facts should be the specific things examiners love to test
- Be comprehensive — do not omit important content
- Return ONLY the JSON object, no markdown, no other text`;
}
