import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { setSessionCookie } from '@/lib/auth';
import { readDb, toPublicUser, writeDb } from '@/lib/db';
import { UserProfile, UserRole } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      targetRole?: string;
      companyName?: string;
    };

    const name = body.name?.trim() ?? '';
    const email = body.email?.trim().toLowerCase() ?? '';
    const password = body.password ?? '';
    const role: UserRole =
      body.role === 'recruiter' || body.role === 'job_seeker' || body.role === 'learner' ? body.role : 'learner';

    if (!name || !email || !email.includes('@') || password.length < 6) {
      return NextResponse.json(
        { error: 'Please provide a full name, valid email, and password (at least 6 characters).' },
        { status: 400 }
      );
    }

    const db = readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const newUser: UserProfile = {
      id: `user-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role,
      headline:
        role === 'recruiter'
          ? `Technical Recruiter${body.companyName ? ` at ${body.companyName.trim()}` : ''}`
          : role === 'job_seeker'
            ? `Aspiring ${body.targetRole?.trim() || 'AI & Data Engineer'}`
            : 'Technical Skill Learner',
      location: 'Remote',
      bio: '',
      education: '',
      experienceSummary: '',
      skills: role === 'recruiter' ? [] : ['Python'],
      targetRole: body.targetRole?.trim() || (role === 'recruiter' ? 'Hiring Manager' : 'Machine Learning Engineer'),
      companyName: role === 'recruiter' ? body.companyName?.trim() || 'Partner Organization' : undefined,
      companyRole: role === 'recruiter' ? 'Technical Recruiter' : undefined,
      shareWithRecruiters: role !== 'recruiter',
      learningHours: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(newUser);
    db.progress[newUser.id] = {
      userId: newUser.id,
      completedLessonIds: [],
      exploredSkillSlugs: [],
      updatedAt: now,
    };
    writeDb(db);

    await setSessionCookie(newUser.id);
    return NextResponse.json({ user: toPublicUser(newUser) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to create account' }, { status: 500 });
  }
}
