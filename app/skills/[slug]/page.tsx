'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  MessageSquare,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { getSkillBySlug } from '@/lib/skills-data';
import { SkillLevel } from '@/lib/types';

export default function SkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const track = getSkillBySlug(slug);
  const { user, progress, refresh } = useAuth();

  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (user && track) {
      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillSlug: track.slug }),
      }).catch(() => {});
    }
  }, [user, track]);

  if (!track) {
    return (
      <AppShell title="Skill Track Not Found">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">We could not locate that technical learning path.</p>
          <Link href="/skills" className="mt-4 inline-block text-sm font-semibold text-[#2563EB] hover:underline">
            Return to all 10 skills
          </Link>
        </div>
      </AppShell>
    );
  }

  const completedIds = new Set(progress?.completedLessonIds ?? []);
  const completedCount = track.lessons.filter((l) => completedIds.has(l.id)).length;
  const completionPct = Math.round((completedCount / track.lessons.length) * 100);

  const visibleLessons =
    selectedLevel === 'All' ? track.lessons : track.lessons.filter((l) => l.level === selectedLevel);

  const handleToggleLesson = async (lessonId: string) => {
    if (!user) {
      setStatusMessage('Sign in to save your lesson progress across sessions.');
      return;
    }
    setTogglingId(lessonId);
    setStatusMessage('');
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          skillSlug: track.slug,
          addSkill: track.shortTitle,
        }),
      });
      if (res.ok) {
        await refresh();
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <AppShell title={`${track.number}. ${track.title}`} subtitle={`${track.category} · ${track.estimatedHours}h guided curriculum`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/skills"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to all 10 skills</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/assistant?skill=${track.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#6D28D9]" />
            <span>Ask AI Tutor</span>
          </Link>
          <Link
            href={`/quizzes?skill=${track.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Take Skill Assessment</span>
          </Link>
        </div>
      </div>

      {statusMessage && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800">
          {statusMessage}{' '}
          <Link href="/auth/login" className="underline">
            Sign in now
          </Link>
        </div>
      )}

      {/* Overview & Progress Header */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <h2 className="text-lg font-semibold text-slate-900">Introduction & Real-World Scope</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{track.introduction}</p>

          <div className="mt-5 grid grid-cols-1 gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-800">Prerequisites</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                {track.prerequisites.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-800">Real-World Applications</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                {track.realWorldApplications.map((app) => (
                  <li key={app} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D28D9]" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#0F172A] p-6 text-white lg:col-span-4">
          <div>
            <p className="text-xs font-medium text-blue-300">Track Mastery Progress</p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums">{completionPct}%</p>
            <p className="mt-1 text-xs text-slate-300 tabular-nums">
              {completedCount} of {track.lessons.length} core modules completed
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${completionPct}%` }} />
            </div>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-300">
            <p className="font-medium text-white">Core Keywords Added on Completion:</p>
            <p className="mt-1 leading-relaxed text-slate-400">{track.coreKeywords.join(' · ')}</p>
          </div>
        </section>
      </div>

      {/* Step-by-Step Learning Roadmap */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Step-by-Step Learning Roadmap</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-5">
          {track.roadmapSteps.map((step) => (
            <div key={step.step} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="font-mono text-xs font-semibold text-[#2563EB]">
                Step {step.step} · {step.level}
              </p>
              <h3 className="mt-1.5 text-sm font-semibold text-slate-900">{step.focus}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.outcome}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Topic-Wise Tutorials & Code Examples */}
      <section className="mt-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Topic Tutorials & Practical Code</h2>
            <p className="text-xs text-slate-500">Filter by difficulty level and mark modules complete as you study.</p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedLevel === lvl ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {visibleLessons.map((lesson) => {
            const isDone = completedIds.has(lesson.id);
            return (
              <article key={lesson.id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-semibold text-[#6D28D9]">{lesson.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.durationMinutes} min study</span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">{lesson.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{lesson.summary}</p>
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === lesson.id}
                    onClick={() => handleToggleLesson(lesson.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4" />}
                    <span>{isDone ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-6">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">Beginner-Friendly Explanation</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{lesson.explanation}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3.5">
                      <p className="text-xs font-semibold text-slate-800">Practical Example</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{lesson.practicalExample}</p>
                    </div>
                  </div>

                  {lesson.codeExample && (
                    <div className="lg:col-span-6">
                      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#0B1120]">
                        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Code2 className="h-3.5 w-3.5 text-blue-400" />
                            <span>{lesson.codeLanguage ?? 'code'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(lesson.id, lesson.codeExample!)}
                            className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedId === lesson.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                          <code>{lesson.codeExample}</code>
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Resources, Practice Exercises & Projects */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-slate-900">Recommended Free Resources</h2>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {track.resources.map((res) => (
              <div key={res.title} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {res.type} · {res.provider}
                  </span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{res.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{res.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Practice Exercises</h2>
            <div className="mt-4 space-y-3">
              {track.practiceExercises.map((ex) => (
                <div key={ex.title} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                  <p className="text-xs font-semibold text-[#6D28D9]">{ex.level}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{ex.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{ex.prompt}</p>
                  <p className="mt-2 text-xs text-slate-500">Hint: {ex.hint}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-base font-semibold text-slate-900">Mini & Final Capstone Projects</h2>
            </div>
            <div className="mt-4 space-y-3">
              {track.projects.map((proj) => (
                <div key={proj.title} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span className="font-semibold text-[#2563EB]">{proj.tier}</span>
                    <span>~{proj.estimatedHours} hours</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{proj.title}</p>
                  <p className="mt-1 text-xs text-slate-600">{proj.description}</p>
                  <p className="mt-2 text-xs text-slate-500">Deliverables: {proj.deliverables.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
