import { NextResponse } from 'next/server';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/gemini';
import { getSkillBySlug } from '@/lib/skills-data';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      skillSlug?: string;
      history?: ChatTurn[];
    };

    const userMessage = body.message?.trim();
    if (!userMessage) {
      return NextResponse.json({ error: 'Please enter a question for the assistant.' }, { status: 400 });
    }

    const track = body.skillSlug && body.skillSlug !== 'general' ? getSkillBySlug(body.skillSlug) : undefined;
    const contextDesc = track
      ? `Active learning path context: ${track.title} (${track.category}). Core keywords: ${track.coreKeywords.join(', ')}.`
      : 'Active context: General technical career guidance across Python, Data Science, Machine Learning, AI Engineering, NLP, Computer Vision, and Generative AI.';

    const ai = getGeminiClient();

    const formattedHistory = (body.history ?? []).slice(-10).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    }));

    const chat = ai.chats.create({
      model: GEMINI_MODEL,
      history: formattedHistory,
      config: {
        systemInstruction: `You are an encouraging, senior technical mentor inside SkillBridge-AI.
${contextDesc}
Your responsibilities:
1. Explain complex AI, ML, Python, and data concepts in plain, beginner-friendly language first, then show clean runnable code examples when helpful.
2. Diagnose programming errors clearly and show exact fixes.
3. Build realistic study plans, practice questions, and technical interview prep tips.
4. Keep formatting crisp with short headings, bullet points, and fenced code blocks. Never invent fake credentials or external links you aren't certain exist.`,
      },
    });

    const response = await chat.sendMessage({ message: userMessage });
    const reply = response.text?.trim();

    if (!reply) {
      return NextResponse.json({ error: 'Gemini returned an empty response.' }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to reach Gemini Learning Assistant.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
