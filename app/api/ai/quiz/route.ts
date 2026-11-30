import { Type } from '@google/genai';
import { NextResponse } from 'next/server';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/gemini';
import { getSkillBySlug } from '@/lib/skills-data';
import { QuizQuestion, SkillLevel } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      skillSlug?: string;
      difficulty?: SkillLevel;
      questionFormat?: 'Mixed' | 'MCQ' | 'True/False' | 'Coding';
      topic?: string;
      count?: number;
    };

    const track = getSkillBySlug(body.skillSlug ?? 'python-programming');
    if (!track) {
      return NextResponse.json({ error: 'Selected skill track was not found.' }, { status: 404 });
    }

    const difficulty: SkillLevel =
      body.difficulty === 'Intermediate' || body.difficulty === 'Advanced' ? body.difficulty : 'Beginner';
    const count = Math.min(Math.max(body.count ?? 5, 3), 8);
    const format = body.questionFormat ?? 'Mixed';
    const topicFocus = body.topic?.trim() ? `Focus specifically on topic: ${body.topic.trim()}.` : '';

    const ai = getGeminiClient();

    const prompt = `Create ${count} high-quality technical assessment questions for the skill "${track.title}" at "${difficulty}" difficulty.
Format preference: ${format}.
${topicFocus}

Rules:
- If format is Mixed, include multiple-choice ("mcq"), true/false ("true_false"), and at least one coding/output-tracing question ("coding") where applicable.
- For "true_false", options MUST be exactly ["True", "False"].
- For "mcq" and "coding", provide exactly 4 distinct options.
- Include a concise "codeSnippet" whenever the question asks about code behavior or debugging (empty string otherwise).
- "correctIndex" must be a zero-based integer index matching the correct option.
- "explanation" must clearly teach why the right answer is correct and why common misconceptions fail.
- "topic" must be a crisp 2-4 word subtopic label.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a senior technical educator writing clear, accurate, unambiguous coding and AI engineering assessments.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['mcq', 'true_false', 'coding'] },
              topic: { type: Type.STRING },
              question: { type: Type.STRING },
              codeSnippet: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['id', 'type', 'topic', 'question', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text ?? '[]') as QuizQuestion[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return NextResponse.json({ error: 'Gemini returned an empty quiz payload. Please retry.' }, { status: 502 });
    }

    const sanitized = parsed.map((q, idx) => ({
      ...q,
      id: q.id || `q-${idx + 1}`,
      correctIndex: Math.min(Math.max(0, Number(q.correctIndex) || 0), Math.max(0, (q.options?.length ?? 1) - 1)),
    }));

    return NextResponse.json({ questions: sanitized, skillTitle: track.title, difficulty });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to generate quiz with Gemini AI.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
