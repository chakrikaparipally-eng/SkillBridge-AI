'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Plus, Search, Star, Trash2, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { ApplicationStatus, ExperienceLevel, JobApplication, JobListing, JobType } from '@/lib/types';

interface ConsentedCandidate {
  id: string;
  name: string;
  email: string;
  headline: string;
  location: string;
  education: string;
  experienceSummary: string;
  targetRole: string;
  skills: string[];
  avgQuizScore: number | null;
  quizzesCompleted: number;
  matchPercentage: number;
  matchingSkills: string[];
  missingSkills: string[];
  resume: {
    fileName: string;
    summary: string;
    projects: string[];
    certifications: string[];
    experience: string[];
    strengths: string[];
  } | null;
}

interface RecruiterApplication extends JobApplication {
  jobTitle: string;
  company: string;
  candidateSkills: string[];
  candidateShared: boolean;
}

export default function RecruiterHubPage() {
  const { user, loading, refresh } = useAuth();
  const [tab, setTab] = useState<'candidates' | 'post' | 'manage'>('candidates');
  const [candidates, setCandidates] = useState<ConsentedCandidate[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [applications, setApplications] = useState<RecruiterApplication[]>([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<ConsentedCandidate | null>(null);
  const [banner, setBanner] = useState('');

  // Post job form state
  const [title, setTitle] = useState('');
  const [companyOverride, setCompanyOverride] = useState<string | null>(null);
  const company = companyOverride ?? user?.companyName ?? 'Northstar Analytics Labs';
  const [category, setCategory] = useState('AI Engineer');
  const [location, setLocation] = useState('Remote');
  const [jobType, setJobType] = useState<JobType>('Full-Time');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Entry-Level');
  const [salaryRange, setSalaryRange] = useState('$95,000 – $115,000 / yr');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('Python, SQL, Machine Learning, APIs');
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('PyTorch, Docker');
  const [qualificationsInput, setQualificationsInput] = useState(
    'B.S. in Computer Science or equivalent project portfolio'
  );
  const [description, setDescription] = useState('');
  const [posting, setPosting] = useState(false);

  const loadRecruiterData = useCallback(async () => {
    if (!user || user.role !== 'recruiter') return;

    const [candRes, jobsRes, appsRes] = await Promise.all([
      fetch(`/api/recruiter/candidates?skill=${encodeURIComponent(skillFilter)}&jobId=${encodeURIComponent(selectedJobId)}`),
      fetch('/api/jobs'),
      fetch('/api/applications'),
    ]);

    if (candRes.ok) {
      const cData = await candRes.json();
      setCandidates(cData.candidates ?? []);
      if (!selectedJobId && cData.evaluatedAgainstJob?.id) {
        setSelectedJobId(cData.evaluatedAgainstJob.id);
      }
    }
    if (jobsRes.ok) {
      const jData = await jobsRes.json();
      setJobs(jData.jobs ?? []);
    }
    if (appsRes.ok) {
      const aData = await appsRes.json();
      setApplications(aData.applications ?? []);
    }
  }, [user, skillFilter, selectedJobId]);

  useEffect(() => {
    if (user?.role !== 'recruiter') return;
    let active = true;

    Promise.all([
      fetch(`/api/recruiter/candidates?skill=${encodeURIComponent(skillFilter)}&jobId=${encodeURIComponent(selectedJobId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch('/api/jobs').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/applications').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cData, jData, aData]) => {
        if (!active) return;
        if (cData) {
          setCandidates(cData.candidates ?? []);
          if (!selectedJobId && cData.evaluatedAgainstJob?.id) {
            setSelectedJobId(cData.evaluatedAgainstJob.id);
          }
        }
        if (jData) setJobs(jData.jobs ?? []);
        if (aData) setApplications(aData.applications ?? []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user?.role, skillFilter, selectedJobId]);

  const handleSwitchDemoRecruiter = async () => {
    await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ demoRole: 'recruiter' }),
    });
    await refresh();
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    setBanner('');
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          company,
          category,
          location,
          jobType,
          experienceLevel,
          salaryRange,
          requiredSkills: requiredSkillsInput.split(',').map((s) => s.trim()).filter(Boolean),
          preferredSkills: preferredSkillsInput.split(',').map((s) => s.trim()).filter(Boolean),
          qualifications: qualificationsInput.split('\n').map((s) => s.trim()).filter(Boolean),
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner(data.error || 'Could not publish job.');
        return;
      }
      setBanner(`Published "${data.job.title}" — now live in Job Research & Candidate Matching.`);
      setTitle('');
      setDescription('');
      setTab('manage');
      await loadRecruiterData();
    } finally {
      setPosting(false);
    }
  };

  const handleUpdateApplication = async (
    applicationId: string,
    updates: { status?: ApplicationStatus; shortlisted?: boolean }
  ) => {
    const res = await fetch('/api/applications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, ...updates }),
    });
    if (res.ok) {
      await loadRecruiterData();
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    const res = await fetch(`/api/jobs/${jobId}`, { method: 'DELETE' });
    if (res.ok) {
      await loadRecruiterData();
    }
  };

  if (!loading && (!user || user.role !== 'recruiter')) {
    return (
      <AppShell title="Recruiter Hub" subtitle="Post job openings, evaluate consented candidates, and manage shortlists">
        <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Users className="mx-auto h-10 w-10 text-[#2563EB]" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Recruiter Access Required</h2>
          <p className="mt-2 text-sm text-slate-600">
            To protect candidate privacy, only verified Recruiter accounts can view opted-in candidate resumes, post
            openings, and shortlist applicants.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleSwitchDemoRecruiter}
              className="rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Sign In as Demo Recruiter
            </button>
            <Link
              href="/auth/signup"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Create Recruiter Account
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const myLiveJobs = jobs.filter((j) => j.recruiterId === user?.id);

  return (
    <AppShell
      title="Recruiter Talent Hub"
      subtitle={`${user?.companyName || 'Hiring Organization'} · Consent-protected candidate discovery & job management`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {[
            { id: 'candidates', label: `Consented Candidates (${candidates.length})` },
            { id: 'post', label: 'Post Job Opportunity' },
            { id: 'manage', label: `Listings (${myLiveJobs.length}) & Applications (${applications.length})` },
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

        {banner && (
          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{banner}</span>
          </div>
        )}
      </div>

      {tab === 'candidates' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter consented candidates by skill or name (e.g., Python, LLMs, SQL)..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="md:col-span-6">
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    Score match against: {j.title} ({j.company})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              {candidates.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No opted-in candidates match that skill filter.
                </div>
              ) : (
                candidates.map((cand) => (
                  <div
                    key={cand.id}
                    onClick={() => setSelectedCandidate(cand)}
                    className={`cursor-pointer rounded-xl border p-5 transition-colors ${
                      selectedCandidate?.id === cand.id
                        ? 'border-[#2563EB] bg-blue-50/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">{cand.name}</h3>
                        <p className="text-xs text-slate-600">{cand.headline}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {cand.location} · Quizzes: {cand.quizzesCompleted}{' '}
                          {cand.avgQuizScore !== null ? `(Avg ${cand.avgQuizScore}%)` : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-lg font-bold text-[#2563EB] tabular-nums">
                          {cand.matchPercentage}%
                        </p>
                        <p className="text-[11px] text-slate-400">Role Match</p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-600">
                      Skills: {cand.skills.join(' · ')}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-6">
              {selectedCandidate ? (
                <div className="sticky top-20 rounded-xl border border-slate-200 bg-white p-6">
                  <div className="border-b border-slate-100 pb-4">
                    <p className="text-xs font-medium text-emerald-700">Consented Candidate Profile</p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">{selectedCandidate.name}</h3>
                    <p className="text-xs text-slate-600">
                      {selectedCandidate.email} · {selectedCandidate.education || 'Education not specified'}
                    </p>
                  </div>

                  <div className="mt-4 space-y-4 text-sm">
                    <div className="rounded-lg bg-[#F8FAFC] p-4 text-xs">
                      <p className="font-semibold text-slate-800">
                        Skill Match Score: <span className="font-mono text-[#2563EB]">{selectedCandidate.matchPercentage}%</span>
                      </p>
                      <p className="mt-1 text-emerald-700">
                        Matching: {selectedCandidate.matchingSkills.join(', ') || 'None'}
                      </p>
                      <p className="mt-0.5 text-amber-700">
                        Missing: {selectedCandidate.missingSkills.join(', ') || 'None'}
                      </p>
                    </div>

                    {selectedCandidate.resume ? (
                      <>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            Resume Summary ({selectedCandidate.resume.fileName})
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {selectedCandidate.resume.summary}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">Key Projects</p>
                          <ul className="mt-1 space-y-1 text-xs text-slate-600">
                            {selectedCandidate.resume.projects.map((p) => (
                              <li key={p}>· {p}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">Experience</p>
                          <ul className="mt-1 space-y-1 text-xs text-slate-600">
                            {selectedCandidate.resume.experience.map((e) => (
                              <li key={e}>· {e}</li>
                            ))}
                          </ul>
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-slate-500">Candidate has not uploaded a resume document yet.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  Select a consented candidate on the left to inspect their resume and skill match breakdown.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'post' && (
        <form onSubmit={handlePostJob} className="mx-auto max-w-3xl space-y-4 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">Publish New Job Opportunity</h2>
          <p className="text-xs text-slate-500">
            Published roles appear immediately in the Job Research and AI Skill Matching modules.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Job Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Junior Machine Learning Engineer"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Company</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompanyOverride(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option>Machine Learning Engineer</option>
                <option>AI Engineer</option>
                <option>Data Scientist</option>
                <option>Data Analyst</option>
                <option>Python Developer</option>
                <option>Generative AI Engineer</option>
                <option>NLP Engineer</option>
                <option>Computer Vision Engineer</option>
                <option>Software Developer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Job Type</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value as JobType)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Internship">Internship</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Experience Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Internship">Internship</option>
                <option value="Entry-Level">Entry-Level</option>
                <option value="Mid-Level">Mid-Level</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Salary Range</label>
              <input
                type="text"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Required Skills (comma-separated)</label>
            <input
              type="text"
              required
              value={requiredSkillsInput}
              onChange={(e) => setRequiredSkillsInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Preferred Skills (comma-separated)</label>
            <input
              type="text"
              value={preferredSkillsInput}
              onChange={(e) => setPreferredSkillsInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Education & Qualification Requirements (one per line)
            </label>
            <textarea
              rows={2}
              value={qualificationsInput}
              onChange={(e) => setQualificationsInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Role Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe day-to-day responsibilities, team structure, and learning support..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={posting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{posting ? 'Publishing...' : 'Publish Live Job Listing'}</span>
          </button>
        </form>
      )}

      {tab === 'manage' && (
        <div className="space-y-6">
          {/* Posted Jobs */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Your Live Job Listings</h2>
            {myLiveJobs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">You have not published any custom job listings yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {myLiveJobs.map((job) => (
                  <div key={job.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job.company} · {job.location} · {job.jobType} · Required: {job.requiredSkills.join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 self-start"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Applications Management */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Candidate Applications & Shortlist</h2>
            </div>
            {applications.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No applications received yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-6 py-3">Candidate</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Match</th>
                      <th className="px-6 py-3">Stage</th>
                      <th className="px-6 py-3">Shortlist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900">{app.candidateName}</p>
                          <p className="text-xs text-slate-500">
                            {app.candidateShared ? app.candidateEmail : 'Consent restricted'}
                          </p>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-700">{app.jobTitle}</td>
                        <td className="px-6 py-3.5 font-mono font-bold text-[#2563EB] tabular-nums">
                          {app.matchScore}%
                        </td>
                        <td className="px-6 py-3.5">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              handleUpdateApplication(app.id, { status: e.target.value as ApplicationStatus })
                            }
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                          >
                            <option value="Submitted">Submitted</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interview">Interview</option>
                            <option value="Offer">Offer</option>
                            <option value="Declined">Declined</option>
                          </select>
                        </td>
                        <td className="px-6 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateApplication(app.id, { shortlisted: !app.shortlisted })}
                            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                              app.shortlisted
                                ? 'border-amber-300 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-white text-slate-600'
                            }`}
                          >
                            <Star className="h-3.5 w-3.5" fill={app.shortlisted ? 'currentColor' : 'none'} />
                            <span>{app.shortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
