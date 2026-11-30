import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in to bookmark jobs.' }, { status: 401 });
  }

  try {
    const { jobId } = (await request.json()) as { jobId?: string };
    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required.' }, { status: 400 });
    }
    const db = readDb();
    const list = db.savedJobs[user.id] ?? [];
    const exists = list.includes(jobId);
    db.savedJobs[user.id] = exists ? list.filter((id) => id !== jobId) : [...list, jobId];
    writeDb(db);
    return NextResponse.json({ savedJobIds: db.savedJobs[user.id], saved: !exists });
  } catch {
    return NextResponse.json({ error: 'Unable to toggle bookmark.' }, { status: 400 });
  }
}
