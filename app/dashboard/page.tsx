'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Briefcase, ClipboardCheck, FileText, GitCompare, TrendingUp } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { SkillProficiencyBars, WeeklyQuizBarChart } from '@/components/SkillCharts';
import { DEMO_JOBS } from '@/lib/jobs-data';
import { rankJobsForCandidate } from '@/lib/matching';
import { SKILL_TRACKS } from '@/lib/skills-data';
import { JobListing } from '@/lib/types';

export default function DashboardPage() {
  const { user, progress, quizResults, savedJobIds, applications, mergedSkills, loading } = useAuth();
  const [jobs, setJobs] = useState<JobListing[]>(DEMO_JOBS);

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.jobs)) setJobs(data.jobs);
      })
      .catch(() => {});
  }, []);

  if (!loading && !user) {
    return (
      <AppShell title="Workspace Dashboard" subtitle="Sign in to view your personalized learning and career metrics">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900">Sign in to personalize your dashboard</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
            Track completed modules across 10 technical skills, store Gemini quiz scores, analyze your resume, and
            compute live skill-to-job match scores.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Sign In or Try Demo Accounts
            </Link>
            <Link
              href="/skills"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Browse 10 Learning Paths
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const completedLessons = new Set(progress?.completedLessonIds ?? []);
  const trackProgressList = SKILL_TRACKS.map((track) => {
    const doneCount = track.lessons.filter((l) => completedLessons.has(l.id)).length;
    const pct = Math.round((doneCount / track.lessons.length) * 100);
    return { track, doneCount, total: track.lessons.length, pct };
  });

  const skillsExplored = progress?.exploredSkillSlugs.length ?? 0;
  const coursesInProgress = trackProgressList.filter((t) => t.doneCount > 0 && t.doneCount < t.total).length;
  const completedCourses = trackProgressList.filter((t) => t.doneCount === t.total).length;
  const quizzesCompleted = quizResults.length;
  const avgQuizScore = quizzesCompleted
    ? Math.round(quizResults.reduce((acc, q) => acc + q.percentage, 0) / quizzesCompleted)
    : 0;
  const learningHours = user?.learningHours ?? 0;

  const rankedJobs = rankJobsForCandidate(mergedSkills, jobs).slice(0, 3);
  const savedJobsList = jobs.filter((j) => savedJobIds.includes(j.id));

  const proficiencyItems = trackProgressList.slice(0, 5).map((item) => ({
    label: item.track.shortTitle,
    percentage: item.pct,
    detail: `${item.doneCount}/${item.total} modules`,
  }));

  const quizChartData = quizResults
    .slice(0, 6)
    .reverse()
    .map((q) => ({
      label: q.skillTitle.split(' ')[0],
      score: q.percentage,
    }));

  const roleHeadline =
    user?.role === 'recruiter'
      ? 'Recruiter Overview — Post Jobs & Evaluate Consented Talent'
      : user?.role === 'job_seeker'
        ? `Job Seeker Workspace · Target: ${user.targetRole}`
        : `Learner Workspace · Target: ${user?.targetRole || 'Technical Mastery'}`;

  return (
    <AppShell title={`Welcome back, ${user?.name ?? 'Learner'}`} subtitle={roleHeadline}>
      {user?.role === 'recruiter' && (
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-[#0F172A] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-blue-300">Recruiter Mode Active</p>
            <h2 className="mt-1 text-lg font-semibold">Manage Job Postings & Consented Candidates</h2>
            <p className="mt-1 text-sm text-slate-300">
              Publish openings, filter opted-in talent by verified skills, and manage application shortlists.
            </p>
          </div>
          <Link
            href="/recruiter"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <span>Open Recruiter Hub</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* 6 KPI Stat Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'Skills Explored', value: `${skillsExplored}/10`, sub: 'Learning paths' },
          { label: 'In Progress', value: `${coursesInProgress}`, sub: 'Active tracks' },
          { label: 'Completed', value: `${completedCourses}`, sub: 'Finished tracks' },
          { label: 'Quizzes Taken', value: `${quizzesCompleted}`, sub: 'AI assessments' },
          { label: 'Avg Quiz Score', value: `${avgQuizScore}%`, sub: 'Across attempts' },
          { label: 'Learning Hours', value: `${learningHours}h`, sub: 'Logged study' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">{stat.value}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Skill Proficiency Progress</h2>
              <p className="text-xs text-slate-500">Module completion across core tracks</p>
            </div>
            <Link href="/skills" className="text-xs font-semibold text-[#2563EB] hover:underline">
              All 10 paths →
            </Link>
          </div>
          <div className="mt-5">
            <SkillProficiencyBars items={proficiencyItems} />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Assessment Score Trajectory</h2>
              <p className="text-xs text-slate-500">Recent Gemini skill quiz performance</p>
            </div>
            <Link href="/quizzes" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Take new quiz →
            </Link>
          </div>
          <div className="mt-4">
            <WeeklyQuizBarChart data={quizChartData} />
          </div>
        </section>
      </div>

      {/* Recommended Next Steps & Top Job Matches */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Top Skill-Matched Opportunities</h2>
              <p className="text-xs text-slate-500">
                Computed transparently from your {mergedSkills.length} verified skills
              </p>
            </div>
            <Link href="/matching" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Full matcher →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {rankedJobs.map((match) => (
              <div key={match.job.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{match.job.company}</span>
                    <span aria-hidden="true">·</span>
                    <span>{match.job.isDemo ? 'Sample / Demo' : 'Live Recruiter Post'}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900">{match.job.title}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Matched: {match.matchingSkills.join(', ') || 'None yet'}
                    {match.missingSkills.length > 0 ? ` · Missing: ${match.missingSkills.join(', ')}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#2563EB] tabular-nums">
                      {match.matchPercentage}%
                    </p>
                    <p className="text-[11px] text-slate-400">Match</p>
                  </div>
                  <Link
                    href="/jobs"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 lg:col-span-5">
          {/* Recommended Next Steps */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Recommended Next Steps</h2>
            <div className="mt-4 space-y-3">
              <Link
                href="/skill-gap"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm hover:border-[#2563EB]"
              >
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-4 w-4 text-[#6D28D9]" />
                  <span className="font-medium text-slate-800">Run Skill Gap Analysis</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                href="/resume"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm hover:border-[#2563EB]"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-[#2563EB]" />
                  <span className="font-medium text-slate-800">Upload or Edit Resume Profile</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                href="/quizzes"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm hover:border-[#2563EB]"
              >
                <div className="flex items-center gap-3">
                  <ClipboardCheck className="h-4 w-4 text-[#2563EB]" />
                  <span className="font-medium text-slate-800">Take a Timed Gemini Skill Test</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Saved Jobs & Applications Summary */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Saved Jobs & Applications</h2>
              <Link href="/jobs" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Manage →
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">{savedJobsList.length}</p>
                <p className="text-xs text-slate-500">Saved Bookmarks</p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">{applications.length}</p>
                <p className="text-xs text-slate-500">Applications Sent</p>
              </div>
            </div>
            {applications.slice(0, 2).map((app) => (
              <div key={app.id} className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{app.jobTitle}</p>
                  <p className="truncate text-slate-500">{app.company}</p>
                </div>
                <span className="shrink-0 font-medium text-[#2563EB]">{app.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
