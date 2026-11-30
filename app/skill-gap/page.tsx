'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { MatchRadialGauge } from '@/components/SkillCharts';
import { DEMO_JOBS } from '@/lib/jobs-data';
import { buildSkillGapReport } from '@/lib/matching';
import { JobListing } from '@/lib/types';

export default function SkillGapPage() {
  const { mergedSkills } = useAuth();
  const [jobs, setJobs] = useState<JobListing[]>(DEMO_JOBS);
  const [selectedJobId, setSelectedJobId] = useState(DEMO_JOBS[0].id);

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          setJobs(data.jobs);
          setSelectedJobId(data.jobs[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const targetJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];

  const report = useMemo(() => {
    const activeSkills =
      mergedSkills.length > 0 ? mergedSkills : ['Python', 'NumPy', 'Pandas', 'SQL', 'Machine Learning'];
    return buildSkillGapReport(
      activeSkills,
      targetJob.title,
      Array.from(new Set([...targetJob.requiredSkills, ...targetJob.preferredSkills.slice(0, 2)]))
    );
  }, [mergedSkills, targetJob]);

  const primaryLearnHref =
    report.missingSkills.length > 0 ? `/skills/${report.missingSkills[0].recommendedTrackSlug}` : '/skills';

  return (
    <AppShell
      title="Skill Gap Analysis"
      subtitle="Compare your current skills against target role requirements and generate a personalized closing roadmap"
    >
      {/* Role Selector */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="target-role-select" className="block text-xs font-semibold text-slate-700">
            Select Target Job Role to Benchmark Against
          </label>
          <select
            id="target-role-select"
            value={targetJob.id}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="mt-1.5 w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-[#2563EB] focus:outline-none"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} — {job.company} ({job.isDemo ? 'Sample' : 'Live'})
              </option>
            ))}
          </select>
        </div>

        <Link
          href={primaryLearnHref}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <span>Improve My Skills</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Gap Overview */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="flex items-center gap-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <MatchRadialGauge percentage={report.matchPercentage} label="Readiness" />
          <div>
            <p className="text-xs font-medium text-slate-500">Target Role Benchmark</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">{report.targetRoleTitle}</h2>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              {report.matchedSkills.length} of {report.requiredSkills.length} role skills satisfied
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h3 className="text-sm font-semibold text-slate-900">Skills Comparison Matrix</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-emerald-50/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                <span>Verified Matched Skills ({report.matchedSkills.length})</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {report.matchedSkills.join(' · ') || 'No matching skills yet'}
              </p>
            </div>
            <div className="rounded-lg bg-amber-50/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <AlertCircle className="h-4 w-4" />
                <span>Missing Skills to Close ({report.missingSkills.length})</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {report.missingSkills.map((m) => m.skill).join(' · ') || 'All role skills covered!'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Missing Skills Priority Table & Roadmap */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">Prioritized Missing Skills & Recommended Courses</h2>
          {report.missingSkills.length === 0 ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
              You satisfy all tracked skills for {report.targetRoleTitle}. Practice with a timed Advanced quiz or
              apply directly!
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {report.missingSkills.map((item) => (
                <div key={item.skill} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          item.priority === 'High'
                            ? 'text-red-700'
                            : item.priority === 'Medium'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {item.priority} Priority
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">Recommended Track: {item.recommendedTrackTitle}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{item.skill}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{item.reason}</p>
                  </div>
                  <Link
                    href={`/skills/${item.recommendedTrackSlug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:border-[#2563EB] whitespace-nowrap shrink-0"
                  >
                    <span>Improve My Skills</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Actionable Closing Roadmap</h2>
          <p className="mt-1 text-xs text-slate-500">Ordered sequence to reach 100% role skill readiness</p>

          {report.roadmap.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">
              Your skill set is aligned with this role. Head to Job Research to submit your application.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {report.roadmap.map((step) => (
                <Link
                  key={step.phase}
                  href={`/skills/${step.trackSlug}`}
                  className="block rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 transition-colors hover:border-[#2563EB]"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#6D28D9]">{step.phase}</span>
                    <span>{step.duration}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{step.title}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
