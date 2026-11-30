'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, FileUp, Loader2, Save } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { ResumeAnalysis } from '@/lib/types';

export default function ResumeAnalyzerPage() {
  const { user, resumes, refresh } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Machine Learning Engineer');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [analysisState, setAnalysisState] = useState<ResumeAnalysis | null>(null);
  const analysis = analysisState ?? resumes[0] ?? null;

  // Editable profile fields extracted from resume
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editSkills, setEditSkills] = useState('');
  const [editLangs, setEditLangs] = useState('');
  const [editEducation, setEditEducation] = useState('');
  const [editProjects, setEditProjects] = useState('');
  const [editExperience, setEditExperience] = useState('');
  const [savingEdits, setSavingEdits] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleToggleEditMode = () => {
    if (!editMode && analysis) {
      setEditName(analysis.candidateName);
      setEditEmail(analysis.email);
      setEditSkills(analysis.technicalSkills.join(', '));
      setEditLangs(analysis.programmingLanguages.join(', '));
      setEditEducation(analysis.education.join('\n'));
      setEditProjects(analysis.projects.join('\n'));
      setEditExperience(analysis.experience.join('\n'));
    }
    setEditMode(!editMode);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');
    setAnalyzing(true);
    try {
      const formData = new FormData();
      if (selectedFile) formData.append('file', selectedFile);
      if (resumeText.trim()) formData.append('resumeText', resumeText.trim());
      formData.append('targetRole', targetRole);

      const res = await fetch('/api/resume/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Resume analysis failed.');
        return;
      }
      setAnalysisState(data.analysis);
      setEditMode(false);
      await refresh();
    } catch {
      setError('Network error uploading resume.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdits(true);
    setError('');
    setSavedNotice('');
    try {
      const splitComma = (val: string) =>
        val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      const splitLines = (val: string) =>
        val
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

      const res = await fetch('/api/resume/analyze', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: editName,
          email: editEmail,
          technicalSkills: splitComma(editSkills),
          programmingLanguages: splitComma(editLangs),
          education: splitLines(editEducation),
          projects: splitLines(editProjects),
          experience: splitLines(editExperience),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save extracted edits.');
        return;
      }
      setAnalysisState(data.analysis);
      setEditMode(false);
      setSavedNotice('Extracted profile saved and synced to your Skill Matcher.');
      await refresh();
    } finally {
      setSavingEdits(false);
    }
  };

  return (
    <AppShell
      title="AI Resume Analyzer"
      subtitle="Upload PDF or DOCX resumes to extract skills, projects, and ATS recommendations via Gemini AI"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload & Parse Form */}
        <form onSubmit={handleAnalyze} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 h-fit">
          <h2 className="text-base font-semibold text-slate-900">Upload Resume (PDF / DOCX)</h2>

          <div>
            <label className="block text-xs font-medium text-slate-700">Target Role Benchmark</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
            >
              <option>Machine Learning Engineer</option>
              <option>AI Engineer</option>
              <option>Data Scientist</option>
              <option>Data Analyst</option>
              <option>Python Developer</option>
              <option>Generative AI Engineer</option>
              <option>NLP Engineer</option>
              <option>Computer Vision Engineer</option>
            </select>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#2563EB]">
            <FileUp className="h-7 w-7 text-[#2563EB]" />
            <p className="mt-2 text-sm font-medium text-slate-800">
              {selectedFile ? selectedFile.name : 'Choose a PDF, DOCX, or TXT file'}
            </p>
            <p className="mt-1 text-xs text-slate-500">Parsed securely on the server (max 8 MB)</p>
            <input
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>

          <div>
            <label className="block text-xs font-medium text-slate-700">Or Paste Resume Text</label>
            <textarea
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume summary, technical skills, education, and projects here..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing || (!selectedFile && resumeText.trim().length < 30)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {analyzing && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{analyzing ? 'Extracting & Analyzing...' : 'Analyze Resume with AI'}</span>
          </button>
        </form>

        {/* Extracted Dashboard */}
        <div className="space-y-6 lg:col-span-7">
          {savedNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {!analysis ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No resume analyzed yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Upload a PDF or DOCX resume on the left to inspect extracted entities, ATS feedback, and suitable roles.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Source: {analysis.fileName} · Parsed {analysis.uploadedAt.slice(0, 10)}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{analysis.candidateName}</h2>
                    <p className="text-xs text-slate-600">{analysis.email || 'No email detected'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {user && (
                      <button
                        type="button"
                        onClick={handleToggleEditMode}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {editMode ? 'Cancel Edit' : 'Edit Extracted Info'}
                      </button>
                    )}
                    <Link
                      href="/matching"
                      className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
                    >
                      Match With Jobs →
                    </Link>
                  </div>
                </div>

                {editMode ? (
                  <form onSubmit={handleSaveEdits} className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Candidate Name</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Email</label>
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Technical Skills (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editSkills}
                        onChange={(e) => setEditSkills(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Programming Languages (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={editLangs}
                        onChange={(e) => setEditLangs(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Education (one per line)</label>
                      <textarea
                        rows={2}
                        value={editEducation}
                        onChange={(e) => setEditEducation(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Projects (one per line)</label>
                      <textarea
                        rows={2}
                        value={editProjects}
                        onChange={(e) => setEditProjects(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Experience (one per line)</label>
                      <textarea
                        rows={2}
                        value={editExperience}
                        onChange={(e) => setEditExperience(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingEdits}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{savingEdits ? 'Saving...' : 'Save Extracted Profile'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 space-y-4 text-sm">
                    {analysis.summary && <p className="text-slate-600">{analysis.summary}</p>}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Technical Skills</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {analysis.technicalSkills.join(' · ') || 'None extracted'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Programming Languages</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {analysis.programmingLanguages.join(' · ') || 'None extracted'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Education</p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {analysis.education.map((e) => (
                            <li key={e}>{e}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Certifications & Achievements</p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {[...analysis.certifications, ...analysis.achievements].map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Projects</p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {analysis.projects.map((p) => (
                            <li key={p}>· {p}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">Experience</p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-600">
                          {analysis.experience.map((ex) => (
                            <li key={ex}>· {ex}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* AI Resume Insights & ATS Recommendations */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">Resume Strengths</h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                    {analysis.strengths.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">Missing Skills & Gaps</h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-amber-800">
                    {analysis.missingSkills.map((m) => (
                      <li key={m}>· {m}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">ATS Recommendations</h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                    {analysis.atsRecommendations.map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-semibold text-slate-900">Suitable Job Roles</h3>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#2563EB] font-medium">
                    {analysis.suitableJobRoles.map((role) => (
                      <li key={role}>· {role}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
