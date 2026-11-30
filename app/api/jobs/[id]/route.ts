import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Recruiter access required.' }, { status: 403 });
  }
  const { id } = await params;

  try {
    const body = (await request.json()) as { status?: 'Active' | 'Paused' | 'Closed' };
    const db = readDb();
    const index = db.jobs.findIndex((j) => j.id === id && j.recruiterId === user.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Listing not found or unauthorized.' }, { status: 404 });
    }
    if (body.status) {
      db.jobs[index].status = body.status;
    }
    writeDb(db);
    return NextResponse.json({ job: db.jobs[index] });
  } catch {
    return NextResponse.json({ error: 'Invalid update request.' }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Recruiter access required.' }, { status: 403 });
  }
  const { id } = await params;

  const db = readDb();
  const index = db.jobs.findIndex((j) => j.id === id && j.recruiterId === user.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Listing not found or unauthorized.' }, { status: 404 });
  }
  db.jobs.splice(index, 1);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
