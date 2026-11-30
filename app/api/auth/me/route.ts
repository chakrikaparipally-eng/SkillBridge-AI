import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, toPublicUser, writeDb } from '@/lib/db';
import { UserRole } from '@/lib/types';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const db = readDb();
  const progress = db.progress[user.id] ?? {
    userId: user.id,
    completedLessonIds: [],
    exploredSkillSlugs: [],
    updatedAt: user.updatedAt,
  };
  const quizResults = db.quizResults.filter((q) => q.userId === user.id);
  const resumes = db.resumes.filter((r) => r.userId === user.id);
  const savedJobIds = db.savedJobs[user.id] ?? [];
  const applications = db.applications.filter((a) => a.userId === user.id);

  return NextResponse.json({
    user,
    progress,
    quizResults,
    resumes,
    savedJobIds,
    applications,
  });
}

export async function PATCH(request: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      role?: UserRole;
      headline?: string;
      location?: string;
      bio?: string;
      education?: string;
      experienceSummary?: string;
      skills?: string[];
      targetRole?: string;
      companyName?: string;
      companyRole?: string;
      shareWithRecruiters?: boolean;
    };

    const db = readDb();
    const index = db.users.findIndex((u) => u.id === sessionUser.id);
    if (index === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const existing = db.users[index];
    const validRoles: UserRole[] = ['learner', 'job_seeker', 'recruiter'];

    db.users[index] = {
      ...existing,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
      role: body.role && validRoles.includes(body.role) ? body.role : existing.role,
      headline: typeof body.headline === 'string' ? body.headline.trim() : existing.headline,
      location: typeof body.location === 'string' ? body.location.trim() : existing.location,
      bio: typeof body.bio === 'string' ? body.bio.trim() : existing.bio,
      education: typeof body.education === 'string' ? body.education.trim() : existing.education,
      experienceSummary:
        typeof body.experienceSummary === 'string' ? body.experienceSummary.trim() : existing.experienceSummary,
      skills: Array.isArray(body.skills)
        ? Array.from(new Set(body.skills.map((s) => String(s).trim()).filter(Boolean)))
        : existing.skills,
      targetRole: typeof body.targetRole === 'string' ? body.targetRole.trim() : existing.targetRole,
      companyName: typeof body.companyName === 'string' ? body.companyName.trim() : existing.companyName,
      companyRole: typeof body.companyRole === 'string' ? body.companyRole.trim() : existing.companyRole,
      shareWithRecruiters:
        typeof body.shareWithRecruiters === 'boolean' ? body.shareWithRecruiters : existing.shareWithRecruiters,
      updatedAt: new Date().toISOString(),
    };

    writeDb(db);
    return NextResponse.json({ user: toPublicUser(db.users[index]) });
  } catch {
    return NextResponse.json({ error: 'Invalid profile update payload' }, { status: 400 });
  }
}
