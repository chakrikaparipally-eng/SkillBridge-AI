import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';
import { calculateJobMatch } from '@/lib/matching';
import { ApplicationStatus, JobApplication } from '@/lib/types';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ applications: [] });
  }
  const db = readDb();

  if (user.role === 'recruiter') {
    const myJobIds = new Set(db.jobs.filter((j) => j.recruiterId === user.id || j.isDemo).map((j) => j.id));
    const applications = db.applications
      .filter((a) => myJobIds.has(a.jobId))
      .map((app) => {
        const candidate = db.users.find((u) => u.id === app.userId);
        const job = db.jobs.find((j) => j.id === app.jobId);
        return {
          ...app,
          jobTitle: job?.title ?? 'Unknown Role',
          company: job?.company ?? '',
          candidateSkills: candidate?.shareWithRecruiters ? candidate.skills : [],
          candidateShared: candidate?.shareWithRecruiters ?? false,
        };
      });
    return NextResponse.json({ applications });
  }

  const applications = db.applications
    .filter((a) => a.userId === user.id)
    .map((app) => {
      const job = db.jobs.find((j) => j.id === app.jobId);
      return {
        ...app,
        jobTitle: job?.title ?? 'Position',
        company: job?.company ?? '',
        location: job?.location ?? '',
        jobType: job?.jobType ?? 'Full-Time',
        isDemo: job?.isDemo ?? true,
      };
    });

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to submit an application.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { jobId?: string; coverNote?: string };
    if (!body.jobId) {
      return NextResponse.json({ error: 'jobId is required.' }, { status: 400 });
    }

    const db = readDb();
    const job = db.jobs.find((j) => j.id === body.jobId);
    if (!job) {
      return NextResponse.json({ error: 'Job listing not found.' }, { status: 404 });
    }

    const alreadyApplied = db.applications.find((a) => a.jobId === job.id && a.userId === user.id);
    if (alreadyApplied) {
      return NextResponse.json({ error: 'You have already applied to this position.' }, { status: 409 });
    }

    const latestResume = db.resumes.find((r) => r.userId === user.id);
    const mergedSkills = Array.from(
      new Set([...user.skills, ...(latestResume?.technicalSkills ?? []), ...(latestResume?.programmingLanguages ?? [])])
    );

    const match = calculateJobMatch(mergedSkills, job);
    const now = new Date().toISOString();

    const application: JobApplication = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      jobId: job.id,
      userId: user.id,
      candidateName: user.name,
      candidateEmail: user.email,
      coverNote:
        body.coverNote?.trim() ||
        `Applying with ${match.matchingSkills.length} matched skills (${match.matchingSkills.join(', ') || 'foundational profile'}).`,
      matchScore: match.matchPercentage,
      matchingSkills: match.matchingSkills,
      missingSkills: match.missingSkills,
      status: 'Submitted',
      shortlisted: false,
      appliedAt: now,
      updatedAt: now,
    };

    db.applications.unshift(application);
    writeDb(db);

    return NextResponse.json({ application }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit application.' }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Recruiter access required.' }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      applicationId?: string;
      status?: ApplicationStatus;
      shortlisted?: boolean;
    };
    if (!body.applicationId) {
      return NextResponse.json({ error: 'applicationId is required.' }, { status: 400 });
    }

    const db = readDb();
    const index = db.applications.findIndex((a) => a.id === body.applicationId);
    if (index === -1) {
      return NextResponse.json({ error: 'Application not found.' }, { status: 404 });
    }

    if (body.status) db.applications[index].status = body.status;
    if (typeof body.shortlisted === 'boolean') db.applications[index].shortlisted = body.shortlisted;
    db.applications[index].updatedAt = new Date().toISOString();

    writeDb(db);
    return NextResponse.json({ application: db.applications[index] });
  } catch {
    return NextResponse.json({ error: 'Unable to update application.' }, { status: 400 });
  }
}
