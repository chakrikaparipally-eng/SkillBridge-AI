'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, Plus, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { PublicUser, UserRole } from '@/lib/types';

function ProfileEditorForm({ user, onSaved }: { user: PublicUser; onSaved: () => Promise<void> }) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState<UserRole>(user.role);
  const [headline, setHeadline] = useState(user.headline);
  const [location, setLocation] = useState(user.location);
  const [education, setEducation] = useState(user.education);
  const [experienceSummary, setExperienceSummary] = useState(user.experienceSummary);
  const [bio, setBio] = useState(user.bio);
  const [targetRole, setTargetRole] = useState(user.targetRole);
  const [companyName, setCompanyName] = useState(user.companyName ?? '');
  const [skills, setSkills] = useState<string[]>(user.skills);
  const [newSkill, setNewSkill] = useState('');
  const [shareWithRecruiters, setShareWithRecruiters] = useState(user.shareWithRecruiters);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState('');

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, trimmed]);
    }
    setNewSkill('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedBanner(false);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          headline,
          location,
          education,
          experienceSummary,
          bio,
          targetRole,
          companyName,
          skills,
          shareWithRecruiters,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update profile.');
        return;
      }
      await onSaved();
      setSavedBanner(true);
    } catch {
      setError('Network error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Profile saved. Your dashboard and skill match percentages are updated.</span>
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700">Workspace Role</label>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { id: 'learner' as UserRole, label: 'Learner' },
            { id: 'job_seeker' as UserRole, label: 'Job Seeker' },
            { id: 'recruiter' as UserRole, label: 'Recruiter' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRole(opt.id)}
              className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${
                role === opt.id
                  ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="San Francisco, CA / Remote"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700">Professional Headline</label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">
            {role === 'recruiter' ? 'Company Name' : 'Target Job Role'}
          </label>
          <input
            type="text"
            value={role === 'recruiter' ? companyName : targetRole}
            onChange={(e) => (role === 'recruiter' ? setCompanyName(e.target.value) : setTargetRole(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Education</label>
        <input
          type="text"
          value={education}
          onChange={(e) => setEducation(e.target.value)}
          placeholder="B.S. Computer Science"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Experience Summary</label>
        <input
          type="text"
          value={experienceSummary}
          onChange={(e) => setExperienceSummary(e.target.value)}
          placeholder="Internships, tutoring, or academic projects"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">
          Verified Technical Skills ({skills.length})
        </label>
        <p className="mt-0.5 text-xs text-slate-500">
          Used directly by the Skill-to-Job Matching and Skill Gap engines.
        </p>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSkill();
              }
            }}
            placeholder="Add skill (e.g., PyTorch, FastAPI, SQL)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSkills(skills.filter((s) => s !== skill))}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-red-300 hover:bg-red-50"
              title="Click to remove skill"
            >
              <span>{skill}</span>
              <X className="h-3 w-3 text-slate-400" />
            </button>
          ))}
        </div>
      </div>

      {role !== 'recruiter' && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={shareWithRecruiters}
              onChange={(e) => setShareWithRecruiters(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
            />
            <div>
              <p className="text-sm font-medium text-slate-900">
                Share my profile and resume summary with verified recruiters
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Recruiters can only discover and view candidates who explicitly opt in here.
              </p>
            </div>
          </label>
        </div>
      )}

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Save Profile Changes</span>
        </button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { user, refresh, loading } = useAuth();

  if (!loading && !user) {
    return (
      <AppShell title="User Profile" subtitle="Manage your account, skills, and recruiter visibility">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">Sign in to view and edit your user profile.</p>
          <Link
            href="/auth/login"
            className="mt-4 inline-block rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Profile & Role Settings" subtitle="Customize your active role, verified skill list, and consent preferences">
      {user ? <ProfileEditorForm key={`${user.id}-${user.updatedAt}`} user={user} onSaved={refresh} /> : null}
    </AppShell>
  );
}
