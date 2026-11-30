'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, Loader2, Play, RotateCcw, XCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { SKILL_TRACKS } from '@/lib/skills-data';
import { QuizQuestion, SkillLevel } from '@/lib/types';

function QuizzesContent() {
  const searchParams = useSearchParams();
  const initialSkill = searchParams.get('skill') || SKILL_TRACKS[0].slug;
  const { user, quizResults, refresh } = useAuth();

  const [skillSlug, setSkillSlug] = useState(initialSkill);
  const [difficulty, setDifficulty] = useState<SkillLevel>('Beginner');
  const [questionFormat, setQuestionFormat] = useState<'Mixed' | 'MCQ' | 'True/False' | 'Coding'>('Mixed');
  const [topic, setTopic] = useState('');

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timeSpent, setTimeSpent] = useState(0);
  const [savingResult, setSavingResult] = useState(false);

  const selectedTrack = SKILL_TRACKS.find((t) => t.slug === skillSlug) ?? SKILL_TRACKS[0];

  useEffect(() => {
    if (questions.length === 0 || submitted) return;
    const timer = setInterval(() => {
      setTimeSpent((s) => s + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [questions.length, submitted]);

  const handleStartQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError('');
    setQuestions([]);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(300);
    setTimeSpent(0);

    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillSlug,
          difficulty,
          questionFormat,
          topic,
          count: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not generate quiz questions.');
        return;
      }
      setQuestions(data.questions ?? []);
    } catch {
      setError('Network error generating Gemini skill quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (submitted || questions.length === 0) return;
    setSubmitted(true);

    let score = 0;
    const weakSet = new Set<string>();
    const strongSet = new Set<string>();

    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
        strongSet.add(q.topic);
      } else {
        weakSet.add(q.topic);
      }
    });

    const weakTopics = Array.from(weakSet);
    const recommendedTopics =
      weakTopics.length > 0
        ? weakTopics
        : selectedTrack.roadmapSteps.slice(-2).map((s) => s.focus);

    if (user) {
      setSavingResult(true);
      try {
        await fetch('/api/quizzes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            skillSlug: selectedTrack.slug,
            skillTitle: selectedTrack.title,
            difficulty,
            score,
            totalQuestions: questions.length,
            weakTopics,
            recommendedTopics,
            timeSpentSeconds: timeSpent,
          }),
        });
        await refresh();
      } finally {
        setSavingResult(false);
      }
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const scoreCount = questions.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  const percentage = questions.length ? Math.round((scoreCount / questions.length) * 100) : 0;
  const performanceLevel =
    percentage >= 85
      ? 'Advanced Mastery'
      : percentage >= 70
        ? 'Proficient'
        : percentage >= 50
          ? 'Developing'
          : 'Foundational';

  const weakTopicsComputed = Array.from(
    new Set(questions.filter((q) => answers[q.id] !== q.correctIndex).map((q) => q.topic))
  );

  return (
    <AppShell
      title="Interactive Skill Test & Quizzes"
      subtitle="Timed Gemini-generated assessments across MCQ, True/False, and Coding formats"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Quiz Builder & Active Assessment */}
        <div className="space-y-6 lg:col-span-8">
          <form onSubmit={handleStartQuiz} className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Configure Assessment</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">Technical Skill</label>
                <select
                  value={skillSlug}
                  onChange={(e) => setSkillSlug(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                >
                  {SKILL_TRACKS.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.number}. {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Difficulty Level</label>
                <div className="mt-1 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                  {(['Beginner', 'Intermediate', 'Advanced'] as SkillLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        difficulty === lvl ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Question Format</label>
                <select
                  value={questionFormat}
                  onChange={(e) =>
                    setQuestionFormat(e.target.value as 'Mixed' | 'MCQ' | 'True/False' | 'Coding')
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Mixed">Mixed (MCQ, True/False, Coding)</option>
                  <option value="MCQ">Multiple Choice Only</option>
                  <option value="True/False">True or False Only</option>
                  <option value="Coding">Coding & Output Tracing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Topic Focus (Optional)</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Cross-validation, Window functions, Attention"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">5 questions · 5:00 timed assessment · Powered by Gemini AI</p>
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                <span>{generating ? 'Generating Quiz...' : 'Generate & Start Quiz'}</span>
              </button>
            </div>
          </form>

          {/* Active Quiz Session */}
          {questions.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#0F172A] px-5 py-3.5 text-white">
                <div>
                  <p className="text-xs text-blue-300">
                    {selectedTrack.title} · {difficulty}
                  </p>
                  <p className="text-sm font-semibold tabular-nums">
                    Answered {Object.keys(answers).length} of {questions.length}
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-sm font-semibold tabular-nums">
                  <Clock className="h-4 w-4 text-blue-300" />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>
              </div>

              {submitted && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Assessment Results</p>
                      <h3 className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                        {scoreCount} / {questions.length} ({percentage}%) — {performanceLevel}
                      </h3>
                      {savingResult && <p className="mt-1 text-xs text-slate-500">Saving attempt to history...</p>}
                      {!user && (
                        <p className="mt-1 text-xs text-slate-500">
                          <Link href="/auth/login" className="font-semibold text-[#2563EB] underline">
                            Sign in
                          </Link>{' '}
                          to save quiz history to your profile.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>New Quiz</span>
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">Topics Needing Improvement</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {weakTopicsComputed.length > 0
                          ? weakTopicsComputed.join(' · ')
                          : 'None detected in this quiz—consider advancing to the next difficulty tier.'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-800">Recommended Next Action</p>
                      <Link
                        href={`/skills/${selectedTrack.slug}`}
                        className="mt-1 inline-block text-sm font-semibold text-[#2563EB] hover:underline"
                      >
                        Review {selectedTrack.shortTitle} Tutorials & Exercises →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Question {idx + 1} · {q.topic} ·{' '}
                        {q.type === 'true_false' ? 'True / False' : q.type === 'coding' ? 'Coding' : 'Multiple Choice'}
                      </span>
                      {submitted && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                          <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base font-semibold text-slate-900">{q.question}</h3>

                    {q.codeSnippet && q.codeSnippet.trim() && (
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0B1120] p-4 font-mono text-xs text-slate-100">
                        <code>{q.codeSnippet}</code>
                      </pre>
                    )}

                    <div className="mt-4 space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isRightOpt = q.correctIndex === optIdx;
                        let style = 'border-slate-200 bg-white text-slate-800 hover:border-[#2563EB]';
                        if (submitted) {
                          if (isRightOpt) style = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                          else if (isSelected && !isRightOpt) style = 'border-red-300 bg-red-50 text-red-900';
                        } else if (isSelected) {
                          style = 'border-[#2563EB] bg-blue-50 text-[#2563EB] font-medium';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${style}`}
                          >
                            <span className="font-mono text-xs font-semibold text-slate-400">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                        <span className="font-semibold text-slate-900">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {!submitted && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Submit & Score Assessment
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Completed Quiz History */}
        <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 h-fit">
          <h2 className="text-base font-semibold text-slate-900">Completed Quiz History</h2>
          <p className="mt-1 text-xs text-slate-500">Past assessments and topics flagged for review</p>

          {quizResults.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              {user
                ? 'No quiz attempts recorded yet. Generate your first test on the left.'
                : 'Sign in to view and persist your quiz history.'}
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {quizResults.map((res) => (
                <div key={res.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{res.skillTitle}</p>
                    <span className="shrink-0 font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                      {res.percentage}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {res.difficulty} · {res.score}/{res.totalQuestions} · {res.performanceLevel}
                  </p>
                  {res.weakTopics.length > 0 && (
                    <p className="mt-1.5 text-xs text-amber-700">
                      Review: {res.weakTopics.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}

export default function QuizzesPage() {
  return (
    <Suspense fallback={<AppShell title="Interactive Skill Test & Quizzes"><div className="p-6 text-sm text-slate-500">Loading quiz engine...</div></AppShell>}>
      <QuizzesContent />
    </Suspense>
  );
}
