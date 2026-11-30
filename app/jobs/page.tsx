'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, CheckCircle2, MapPin, Search, Send, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { DEMO_JOBS } from '@/lib/jobs-data';
import { calculateJobMatch } from '@/lib/matching';
import { JobListing } from '@/lib/types';

const JOB_CATEGORIES = [
  'All',
  'Machine Learning Engineer',
  'AI Engineer',
  'Data Scientist',
  'Data Analyst',
  'Python Developer',
  'Deep Learning Engineer',
  'NLP Engineer',
  'Computer Vision Engineer',
  'Generative AI Engineer',
  'Software Developer',
];

export default function JobsResearchPage() {
  const { user, savedJobIds, applications, mergedSkills, refresh } = useAuth();
  const [jobs, setJobs] = useState<JobListing[]>(DEMO_JOBS);
  const [tab, setTab] = useState<'browse' | 'saved' | 'applications'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [jobType, setJobType] = useState('All');
  const [experience, setExperience] = useState('All');
  const [category, setCategory] = useState('All');

  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [applyModalJob, setApplyModalJob] = useState<JobListing | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.jobs)) {
          setJobs(data.jobs);
          setSelectedJob((prev) => prev ?? data.jobs[0] ?? null);
        }
      })
      .catch(() => {});
  }, []);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (tab === 'saved' && !savedJobIds.includes(job.id)) return false;
      if (jobType !== 'All' && job.jobType !== jobType) return false;
      if (experience !== 'All' && job.experienceLevel !== experience) return false;
      if (category !== 'All' && job.category !== category) return false;
      if (
        q &&
        !job.title.toLowerCase().includes(q) &&
        !job.company.toLowerCase().includes(q) &&
        !job.location.toLowerCase().includes(q) &&
        !job.requiredSkills.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [jobs, tab, savedJobIds, jobType, experience, category, searchQuery]);

  const handleToggleSave = async (jobId: string) => {
    if (!user) {
      setFeedback('Sign in to bookmark job openings.');
      return;
    }
    const res = await fetch('/api/jobs/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId }),
    });
    if (res.ok) {
      await refresh();
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyModalJob) return;
    setSubmittingApp(true);
    setFeedback('');
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: applyModalJob.id, coverNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Could not submit application.');
        return;
      }
      setApplyModalJob(null);
      setCoverNote('');
      setFeedback('Application submitted and added to your Application Tracker.');
      await refresh();
    } finally {
      setSubmittingApp(false);
    }
  };

  const activeJob = selectedJob ?? filteredJobs[0] ?? null;
  const activeMatch = activeJob ? calculateJobMatch(mergedSkills, activeJob) : null;
  const appliedJobIds = new Set(applications.map((a) => a.jobId));

  return (
    <AppShell
      title="Job Research & Applications"
      subtitle="Entry-level roles & internships · Sample demonstration openings clearly labeled alongside live recruiter posts"
    >
      {/* Top Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {[
            { id: 'browse', label: `All Opportunities (${jobs.length})` },
            { id: 'saved', label: `Saved Bookmarks (${savedJobIds.length})` },
            { id: 'applications', label: `Application Tracker (${applications.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-medium text-blue-800">
            {feedback}
          </div>
        )}
      </div>

      {tab === 'applications' ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Job Application Tracking</h2>
            <p className="text-xs text-slate-500">Live status updates from recruiter review pipelines</p>
          </div>
          {applications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              {user ? 'You have not applied to any positions yet.' : 'Sign in to track your job applications.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Role & Company</th>
                    <th className="px-6 py-3">Skill Match</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Applied Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-900">{app.jobTitle}</p>
                        <p className="text-xs text-slate-500">
                          {app.company} · {app.isDemo ? 'Sample Listing' : 'Live Recruiter Listing'}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 font-mono font-semibold text-[#2563EB] tabular-nums">
                        {app.matchScore}%
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="font-medium text-slate-800">{app.status}</span>
                        {app.shortlisted ? ' · Shortlisted' : ''}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                        {app.appliedAt.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Filter Controls */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, company, skill, or location..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 md:col-span-3"
            >
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 md:col-span-2"
            >
              <option value="All">All Levels</option>
              <option value="Internship">Internship</option>
              <option value="Entry-Level">Entry-Level</option>
              <option value="Mid-Level">Mid-Level</option>
            </select>

            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 md:col-span-2"
            >
              <option value="All">All Types</option>
              <option value="Internship">Internship</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          {/* Two-Column Split: Job List & Detail Inspector */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {filteredJobs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No matching jobs found. Adjust your search or filters.
                </div>
              ) : (
                filteredJobs.map((job) => {
                  const match = calculateJobMatch(mergedSkills, job);
                  const isActive = activeJob?.id === job.id;
                  const isSaved = savedJobIds.includes(job.id);
                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                        isActive ? 'border-[#2563EB] bg-blue-50/30' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500">
                            {job.company} · {job.isDemo ? 'Sample / Demo' : 'Live Recruiter'}
                          </p>
                          <h3 className="mt-1 truncate text-sm font-semibold text-slate-900">{job.title}</h3>
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {job.location} · {job.jobType}
                            </span>
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                            {match.matchPercentage}%
                          </p>
                          <p className="text-[11px] text-slate-400">Match</p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                        <span className="truncate">{job.salaryRange}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSave(job.id);
                          }}
                          className={`inline-flex items-center gap-1 font-medium ${
                            isSaved ? 'text-[#2563EB]' : 'text-slate-500 hover:text-slate-900'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Detail Panel */}
            <div className="lg:col-span-7">
              {activeJob && activeMatch ? (
                <div className="sticky top-20 rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {activeJob.company} · {activeJob.isDemo ? 'Sample / Demonstration Listing' : 'Live Recruiter Listing'} · Posted {activeJob.postedAt}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">{activeJob.title}</h2>
                      <p className="mt-1 text-xs text-slate-600 tabular-nums">
                        {activeJob.location} · {activeJob.jobType} · {activeJob.experienceLevel} · {activeJob.salaryRange}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSave(activeJob.id)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {savedJobIds.includes(activeJob.id) ? 'Saved' : 'Bookmark'}
                      </button>

                      {appliedJobIds.has(activeJob.id) ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Applied</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (!user) {
                              setFeedback('Please sign in first to submit an application.');
                              return;
                            }
                            setApplyModalJob(activeJob);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Apply Now</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Skill Match Summary */}
                  <div className="mt-5 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-800">Your Skill Match Breakdown</p>
                      <p className="font-mono text-base font-bold text-[#2563EB] tabular-nums">
                        {activeMatch.matchPercentage}%
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{activeMatch.formulaSummary}</p>
                    <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-emerald-700">Matching Skills: </span>
                        <span className="text-slate-700">
                          {activeMatch.matchingSkills.join(', ') || 'None yet'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-amber-700">Missing Skills: </span>
                        <span className="text-slate-700">
                          {activeMatch.missingSkills.join(', ') || 'All core skills matched'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4 text-sm">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-800">Role Description</h3>
                      <p className="mt-1 leading-relaxed text-slate-600">{activeJob.description}</p>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-slate-800">Required Skills</h3>
                      <p className="mt-1 text-slate-700">{activeJob.requiredSkills.join(' · ')}</p>
                    </div>

                    {activeJob.preferredSkills.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-slate-800">Preferred Skills</h3>
                        <p className="mt-1 text-slate-600">{activeJob.preferredSkills.join(' · ')}</p>
                      </div>
                    )}

                    <div>
                      <h3 className="text-xs font-semibold text-slate-800">Qualifications</h3>
                      <ul className="mt-1.5 space-y-1 text-slate-600">
                        {activeJob.qualifications.map((q) => (
                          <li key={q} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <Link href="/matching" className="font-semibold text-[#2563EB] hover:underline">
                      Open Full AI Skill Matcher →
                    </Link>
                    <Link href="/skill-gap" className="font-semibold text-[#6D28D9] hover:underline">
                      Analyze Missing Skill Gaps →
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  Select a job listing to inspect requirements and skill match breakdown.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Apply Modal */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Apply to {applyModalJob.title}</h3>
                <p className="text-xs text-slate-500">{applyModalJob.company}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Cover Note / Highlighted Projects
                </label>
                <textarea
                  rows={4}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly share your relevant Python, ML, or data projects..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApp}
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submittingApp ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
