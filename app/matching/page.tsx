'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { MatchRadialGauge } from '@/components/SkillCharts';
import { DEMO_JOBS } from '@/lib/jobs-data';
import { mapSkillToTrack, rankJobsForCandidate } from '@/lib/matching';
import { JobListing } from '@/lib/types';

interface AiMatchInsight {
  reasons: string[];
  suggestedImprovements: string[];
  interviewFocus: string[];
}

export default function MatchingPage() {
  const { mergedSkills } = useAuth();
  const [jobs, setJobs] = useState<JobListing[]>(DEMO_JOBS);
  const [customSkillsOverride, setCustomSkillsOverride] = useState<string[] | null>(null);
  const [skillInput, setSkillInput] = useState('');
  const [aiInsights, setAiInsights] = useState<Record<string, AiMatchInsight>>({});
  const [loadingJobId, setLoadingJobId] = useState<string | null>(null);
  const [aiError, setAiError] = useState('');

  const customSkills = useMemo(
    () =>
      customSkillsOverride ??
      (mergedSkills.length > 0 ? mergedSkills : ['Python', 'NumPy', 'Pandas', 'SQL', 'Machine Learning']),
    [customSkillsOverride, mergedSkills]
  );

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.jobs)) setJobs(data.jobs);
      })
      .catch(() => {});
  }, []);

  const rankedMatches = useMemo(() => rankJobsForCandidate(customSkills, jobs), [customSkills, jobs]);

  const handleAddSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!customSkills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setCustomSkillsOverride([...customSkills, val]);
    }
    setSkillInput('');
  };

  const handleRunAiAnalysis = async (jobId: string) => {
    const match = rankedMatches.find((m) => m.job.id === jobId);
    if (!match) return;
    setLoadingJobId(jobId);
    setAiError('');
    try {
      const res = await fetch('/api/ai/match-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateSkills: customSkills,
          jobTitle: match.job.title,
          company: match.job.company,
          requiredSkills: match.job.requiredSkills,
          matchingSkills: match.matchingSkills,
          missingSkills: match.missingSkills,
          matchPercentage: match.matchPercentage,
          jobDescription: match.job.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Could not generate Gemini match analysis.');
        return;
      }
      setAiInsights((prev) => ({ ...prev, [jobId]: data }));
    } catch {
      setAiError('Network error running Gemini match analysis.');
    } finally {
      setLoadingJobId(null);
    }
  };

  return (
    <AppShell
      title="AI Skill-to-Job Matching System"
      subtitle="Transparent weighted skill overlap algorithm paired with Gemini contextual analysis"
    >
      {/* Candidate Active Skills Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Your Active Candidate Skills</h2>
            <p className="text-xs text-slate-500">
              Synced from your Profile & Resume Analyzer. Add or toggle skills below to test live match updates.
            </p>
          </div>
          <Link href="/resume" className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap">
            Update via Resume Analyzer →
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {customSkills.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setCustomSkillsOverride(customSkills.filter((s) => s !== skill))}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-red-300 hover:bg-red-50"
            >
              <span>{skill}</span>
              <X className="h-3 w-3 text-slate-400" />
            </button>
          ))}
        </div>

        <div className="mt-4 flex max-w-md gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSkill();
              }
            }}
            placeholder="Test adding a skill (e.g., TensorFlow, PyTorch, RAG)..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </section>

      {aiError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {aiError}
        </div>
      )}

      {/* Ranked Job Match Cards */}
      <div className="mt-6 space-y-5">
        {rankedMatches.map((match) => {
          const insight = aiInsights[match.job.id];
          const topMissingTrack = match.prioritySkillToLearn
            ? mapSkillToTrack(match.prioritySkillToLearn)
            : null;

          return (
            <article key={match.job.id} className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div className="flex items-start gap-5">
                  <MatchRadialGauge percentage={match.matchPercentage} label="Fit" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{match.job.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{match.job.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{match.job.isDemo ? 'Sample / Demonstration Listing' : 'Live Recruiter Listing'}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{match.job.title}</h3>
                    <p className="mt-1 font-mono text-xs text-slate-500">{match.formulaSummary}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={loadingJobId === match.job.id}
                    onClick={() => handleRunAiAnalysis(match.job.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-[#6D28D9] hover:text-[#6D28D9]"
                  >
                    {loadingJobId === match.job.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#6D28D9]" />
                    )}
                    <span>{insight ? 'Refresh Gemini Fit Brief' : 'Analyze Fit With Gemini'}</span>
                  </button>

                  {topMissingTrack && (
                    <Link
                      href={`/skills/${topMissingTrack.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <span>Learn {match.prioritySkillToLearn}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Transparent Skills Comparison Grid */}
              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-slate-700">Required Skills</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {match.job.requiredSkills.join(' · ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Candidate Matching Skills ({match.matchingSkills.length})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-800">
                    {match.matchingSkills.join(' · ') || 'None matched yet'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700">
                    Missing Skills ({match.missingSkills.length})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-800">
                    {match.missingSkills.join(' · ') || 'No required gaps remaining'}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-[#F8FAFC] p-3.5 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Recommendation: </span>
                {match.recommendation}
              </div>

              {insight && (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Reasons for Match</p>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      {insight.reasons.map((r) => (
                        <li key={r}>· {r}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Suggested Improvements</p>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      {insight.suggestedImprovements.map((imp) => (
                        <li key={imp}>· {imp}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Interview Prep Focus</p>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      {insight.interviewFocus.map((topic) => (
                        <li key={topic}>· {topic}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
