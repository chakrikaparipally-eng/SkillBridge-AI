import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { setSessionCookie } from '@/lib/auth';
import { readDb, toPublicUser } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string; demoRole?: string };
    const db = readDb();

    if (body.demoRole) {
      const demoEmailMap: Record<string, string> = {
        learner: 'learner@skillmatcher.demo',
        job_seeker: 'seeker@skillmatcher.demo',
        recruiter: 'recruiter@skillmatcher.demo',
      };
      const targetEmail = demoEmailMap[body.demoRole];
      const demoUser = db.users.find((u) => u.email === targetEmail);
      if (!demoUser) {
        return NextResponse.json({ error: 'Demo account unavailable' }, { status: 404 });
      }
      await setSessionCookie(demoUser.id);
      return NextResponse.json({ user: toPublicUser(demoUser) });
    }

    const email = body.email?.trim().toLowerCase() ?? '';
    const password = body.password ?? '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    await setSessionCookie(user.id);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json({ error: 'Sign in failed' }, { status: 500 });
  }
}
