import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in required to save progress.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      lessonId?: string;
      skillSlug?: string;
      hoursDelta?: number;
      addSkill?: string;
    };

    const db = readDb();
    const current = db.progress[user.id] ?? {
      userId: user.id,
      completedLessonIds: [],
      exploredSkillSlugs: [],
      updatedAt: new Date().toISOString(),
    };

    if (body.lessonId) {
      const exists = current.completedLessonIds.includes(body.lessonId);
      current.completedLessonIds = exists
        ? current.completedLessonIds.filter((id) => id !== body.lessonId)
        : [...current.completedLessonIds, body.lessonId];

      const userIdx = db.users.findIndex((u) => u.id === user.id);
      if (userIdx !== -1 && !exists) {
        db.users[userIdx].learningHours = Number((db.users[userIdx].learningHours + (body.hoursDelta ?? 0.75)).toFixed(1));
      }
    }

    if (body.skillSlug && !current.exploredSkillSlugs.includes(body.skillSlug)) {
      current.exploredSkillSlugs = [...current.exploredSkillSlugs, body.skillSlug];
    }

    if (body.addSkill) {
      const userIdx = db.users.findIndex((u) => u.id === user.id);
      if (userIdx !== -1 && !db.users[userIdx].skills.includes(body.addSkill)) {
        db.users[userIdx].skills = [...db.users[userIdx].skills, body.addSkill];
      }
    }

    current.updatedAt = new Date().toISOString();
    db.progress[user.id] = current;
    writeDb(db);

    return NextResponse.json({ progress: current });
  } catch {
    return NextResponse.json({ error: 'Unable to update learning progress' }, { status: 400 });
  }
}
