import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';
import { QuizResult, SkillLevel } from '@/lib/types';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ quizResults: [] });
  }
  const db = readDb();
  const quizResults = db.quizResults
    .filter((q) => q.userId === user.id)
    .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  return NextResponse.json({ quizResults });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in required to save quiz results.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      skillSlug: string;
      skillTitle: string;
      difficulty: SkillLevel;
      score: number;
      totalQuestions: number;
      weakTopics: string[];
      recommendedTopics: string[];
      timeSpentSeconds: number;
    };

    const total = Math.max(1, body.totalQuestions);
    const percentage = Math.round((body.score / total) * 100);
    const performanceLevel: QuizResult['performanceLevel'] =
      percentage >= 85
        ? 'Advanced Mastery'
        : percentage >= 70
          ? 'Proficient'
          : percentage >= 50
            ? 'Developing'
            : 'Foundational';

    const record: QuizResult = {
      id: `quiz-${crypto.randomUUID()}`,
      userId: user.id,
      skillSlug: body.skillSlug,
      skillTitle: body.skillTitle,
      difficulty: body.difficulty,
      score: body.score,
      totalQuestions: total,
      percentage,
      performanceLevel,
      weakTopics: body.weakTopics ?? [],
      recommendedTopics: body.recommendedTopics ?? [],
      timeSpentSeconds: body.timeSpentSeconds ?? 0,
      completedAt: new Date().toISOString(),
    };

    const db = readDb();
    db.quizResults.unshift(record);

    const userIdx = db.users.findIndex((u) => u.id === user.id);
    if (userIdx !== -1) {
      db.users[userIdx].learningHours = Number(
        (db.users[userIdx].learningHours + Math.max(0.2, (body.timeSpentSeconds ?? 120) / 3600)).toFixed(1)
      );
      // Award skill badge into profile if scored >= 70%
      if (percentage >= 70) {
        const shortName = body.skillTitle.replace(' Programming', '').replace(' (NLP)', '').replace(' and Large Language Models (LLMs)', '');
        if (!db.users[userIdx].skills.some((s) => s.toLowerCase() === shortName.toLowerCase())) {
          db.users[userIdx].skills.push(shortName);
        }
      }
    }

    writeDb(db);
    return NextResponse.json({ result: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save quiz result' }, { status: 400 });
  }
}
