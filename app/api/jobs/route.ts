import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';
import { ExperienceLevel, JobListing, JobType } from '@/lib/types';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim().toLowerCase() ?? '';
  const jobType = searchParams.get('jobType') ?? '';
  const experience = searchParams.get('experience') ?? '';
  const category = searchParams.get('category') ?? '';
  const mineOnly = searchParams.get('mine') === 'true';

  const user = await getSessionUser();
  const db = readDb();

  let jobs = db.jobs.filter((j) => (mineOnly && user ? j.recruiterId === user.id : j.status === 'Active'));

  if (q) {
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        j.preferredSkills.some((s) => s.toLowerCase().includes(q))
    );
  }
  if (jobType && jobType !== 'All') {
    jobs = jobs.filter((j) => j.jobType === jobType);
  }
  if (experience && experience !== 'All') {
    jobs = jobs.filter((j) => j.experienceLevel === experience);
  }
  if (category && category !== 'All') {
    jobs = jobs.filter((j) => j.category === category);
  }

  return NextResponse.json({ jobs });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Only Recruiter accounts can publish job listings.' }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      company?: string;
      category?: string;
      location?: string;
      jobType?: JobType;
      experienceLevel?: ExperienceLevel;
      salaryRange?: string;
      requiredSkills?: string[];
      preferredSkills?: string[];
      qualifications?: string[];
      description?: string;
    };

    if (!body.title?.trim() || !body.description?.trim() || !body.requiredSkills?.length) {
      return NextResponse.json(
        { error: 'Job title, description, and at least one required skill are needed.' },
        { status: 400 }
      );
    }

    const newJob: JobListing = {
      id: `live-job-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title.trim(),
      company: body.company?.trim() || user.companyName || 'Hiring Partner',
      category: body.category?.trim() || 'AI Engineer',
      location: body.location?.trim() || 'Remote',
      jobType: body.jobType ?? 'Full-Time',
      experienceLevel: body.experienceLevel ?? 'Entry-Level',
      salaryRange: body.salaryRange?.trim() || 'Competitive / Disclosed in interview',
      requiredSkills: body.requiredSkills.map((s) => s.trim()).filter(Boolean),
      preferredSkills: (body.preferredSkills ?? []).map((s) => s.trim()).filter(Boolean),
      qualifications: (body.qualifications ?? []).map((q) => q.trim()).filter(Boolean),
      description: body.description.trim(),
      postedAt: new Date().toISOString().slice(0, 10),
      isDemo: false,
      recruiterId: user.id,
      status: 'Active',
    };

    const db = readDb();
    db.jobs.unshift(newJob);
    writeDb(db);

    return NextResponse.json({ job: newJob }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to publish job listing.' }, { status: 400 });
  }
}
