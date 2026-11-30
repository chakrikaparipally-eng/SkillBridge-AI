import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb } from '@/lib/db';
import { calculateJobMatch } from '@/lib/matching';

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'recruiter') {
    return NextResponse.json({ error: 'Recruiter authentication required.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const skillQuery = searchParams.get('skill')?.trim().toLowerCase() ?? '';
  const jobId = searchParams.get('jobId') ?? '';

  const db = readDb();
  const targetJob = jobId ? db.jobs.find((j) => j.id === jobId) : db.jobs.find((j) => j.recruiterId === user.id) ?? db.jobs[0];

  // Enforce strict candidate consent: ONLY return candidates who enabled shareWithRecruiters
  const consentedUsers = db.users.filter((u) => u.role !== 'recruiter' && u.shareWithRecruiters === true);

  const candidates = consentedUsers
    .map((candidate) => {
      const resume = db.resumes.find((r) => r.userId === candidate.id);
      const mergedSkills = Array.from(
        new Set([
          ...candidate.skills,
          ...(resume?.technicalSkills ?? []),
          ...(resume?.programmingLanguages ?? []),
        ])
      );
      const match = targetJob ? calculateJobMatch(mergedSkills, targetJob) : null;
      const quizzes = db.quizResults.filter((q) => q.userId === candidate.id);
      const avgQuiz = quizzes.length
        ? Math.round(quizzes.reduce((sum, q) => sum + q.percentage, 0) / quizzes.length)
        : null;

      return {
        id: candidate.id,
        name: candidate.name,
        email: candidate.email,
        headline: candidate.headline,
        location: candidate.location,
        education: candidate.education,
        experienceSummary: candidate.experienceSummary,
        targetRole: candidate.targetRole,
        skills: mergedSkills,
        avgQuizScore: avgQuiz,
        quizzesCompleted: quizzes.length,
        matchPercentage: match?.matchPercentage ?? 0,
        matchingSkills: match?.matchingSkills ?? [],
        missingSkills: match?.missingSkills ?? [],
        resume: resume
          ? {
              fileName: resume.fileName,
              summary: resume.summary,
              projects: resume.projects,
              certifications: resume.certifications,
              experience: resume.experience,
              strengths: resume.strengths,
            }
          : null,
      };
    })
    .filter((c) => {
      if (!skillQuery) return true;
      return (
        c.name.toLowerCase().includes(skillQuery) ||
        c.headline.toLowerCase().includes(skillQuery) ||
        c.skills.some((s) => s.toLowerCase().includes(skillQuery))
      );
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  return NextResponse.json({
    candidates,
    evaluatedAgainstJob: targetJob ? { id: targetJob.id, title: targetJob.title, company: targetJob.company } : null,
  });
}
