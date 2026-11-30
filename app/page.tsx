'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Briefcase, CheckCircle2, FileText, GitCompare, MessageSquare, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { DEMO_JOBS } from '@/lib/jobs-data';
import { SKILL_TRACKS } from '@/lib/skills-data';

export default function LandingPage() {
  const { user } = useAuth();
  const [modalView, setModalView] = useState<'about' | 'contact' | 'privacy' | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const featuredJobs = DEMO_JOBS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            SkillBridge-AI
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link href="/skills" className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Skills
            </Link>
            <Link href="/jobs" className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Jobs
            </Link>
            <Link href="/resume" className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Resume AI
            </Link>
            <Link href="/recruiter" className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Recruiters
            </Link>
            <Link
              href={user ? '/dashboard' : '/auth/login'}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {user ? 'Dashboard' : 'Sign In'}
            </Link>
          </nav>

          <div className="shrink-0">
            <Link
              href={user ? '/dashboard' : '/auth/signup'}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <span>{user ? 'Open Workspace' : 'Get Started'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#0B1120] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-blue-300">
                Technical Skill Development · AI Career Matching · Recruiter Discovery
              </p>
              <h1
                className="mt-4 font-bold tracking-tight text-white text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', lineHeight: 1.08 }}
              >
                Turn Your Skills Into Your Career.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                Learn Python, Machine Learning, Data Science, and Generative AI through step-by-step roadmaps,
                validate knowledge with Gemini-powered quizzes, analyze your PDF or DOCX resume, and match
                transparently with entry-level roles and internships.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={user ? '/dashboard' : '/auth/signup'}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/skills"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4 text-blue-400" />
                  <span>Explore Skills</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900 sm:h-96 lg:h-full lg:min-h-[380px]">
                <img
                  src="/images/hero_career_studio_1794952273041.jpg"
                  alt="Software engineer reviewing data science models and career telemetry charts in a modern studio"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/70 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* 4-column summary strip below hero split */}
          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-800 bg-slate-800 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { metric: '10 Paths', label: 'Python to Generative AI & LLMs' },
              { metric: 'Gemini AI', label: 'Dynamic Quizzes & 24/7 Tutor' },
              { metric: 'PDF / DOCX', label: 'Real Server-Side Resume Extraction' },
              { metric: '100% Formula', label: 'Transparent Skill Match Scoring' },
            ].map((item) => (
              <div key={item.metric} className="bg-[#0F172A] px-6 py-5">
                <p className="font-mono text-lg font-semibold text-white tabular-nums">{item.metric}</p>
                <p className="mt-1 text-xs text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Technical Skills */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Ten Technical Learning Paths
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Every path includes Beginner, Intermediate, and Advanced tutorials, runnable code examples,
              curated free courses, mini projects, and skill assessments.
            </p>
          </div>
          <Link
            href="/skills"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Browse all 10 tracks</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_TRACKS.slice(0, 6).map((track) => (
            <Link
              key={track.slug}
              href={`/skills/${track.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#2563EB]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#2563EB]">{track.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{track.category}</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900 group-hover:text-[#2563EB]">
                  {track.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{track.tagline}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                <span>
                  {track.lessons.length} Core Modules · {track.estimatedHours}h roadmap
                </span>
                <span className="font-medium text-slate-900 group-hover:text-[#2563EB]">Open Path →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              How SkillBridge-AI Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              A connected workflow moving beginners from structured learning to verified job readiness.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01.',
                title: 'Learn & Build Projects',
                desc: 'Follow Beginner to Advanced roadmaps across 10 AI, data, and Python disciplines with practical code exercises.',
              },
              {
                num: '02.',
                title: 'Validate With Gemini Quizzes',
                desc: 'Take timed MCQ, True/False, and coding assessments generated by Gemini AI to pinpoint weak topics.',
              },
              {
                num: '03.',
                title: 'Analyze Resume & Skill Gaps',
                desc: 'Upload your PDF or DOCX resume to extract technical skills, ATS suggestions, and missing role competencies.',
              },
              {
                num: '04.',
                title: 'Match & Connect With Recruiters',
                desc: 'See exact skill match percentages, close remaining gaps, apply to jobs, or opt in for recruiter discovery.',
              },
            ].map((step) => (
              <div key={step.num} className="border-t border-slate-200 pt-5">
                <p className="font-mono text-sm font-semibold text-[#6D28D9]">{step.num}</p>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features Asymmetric Bento Grid */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built for Learners, Job Seekers, and Recruiters
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every workspace module shares one verified skill profile—no disconnected spreadsheets or black-box scores.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#2563EB]">
                <GitCompare className="h-4 w-4" />
                <span>Transparent Skill-to-Job Matching</span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-900">
                Exact Overlap Scoring + AI Career Reasoning
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Instead of opaque numbers, every job match breaks down your matched skills, missing required skills,
                weighted percentage formula, and Gemini AI guidance on what to learn next.
              </p>
            </div>
            <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
              <img
                src="/images/learning_architecture_1794952273041.jpg"
                alt="Technical workstation displaying neural network diagrams and Python implementation"
                referrerPolicy="no-referrer"
                className="h-56 w-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <FileText className="h-5 w-5 text-[#6D28D9]" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">PDF & DOCX Resume Analyzer</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Upload your resume to extract education, skills, projects, and ATS recommendations, then edit your
                profile directly.
              </p>
              <Link href="/resume" className="mt-4 inline-block text-xs font-semibold text-[#2563EB] hover:underline">
                Try Resume Analyzer →
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <MessageSquare className="h-5 w-5 text-[#2563EB]" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">AI Learning Assistant</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Ask beginner questions, debug Python tracebacks, request study schedules, or rehearse technical
                interview questions with Gemini AI.
              </p>
              <Link href="/assistant" className="mt-4 inline-block text-xs font-semibold text-[#2563EB] hover:underline">
                Open AI Tutor →
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#0F172A] p-6 text-white">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
              <h3 className="mt-3 text-base font-semibold text-white">Consent-First Recruiter Hub</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Recruiters post roles, filter opted-in candidates by verified skills, review match scores, and manage
                shortlists securely.
              </p>
              <Link href="/recruiter" className="mt-4 inline-block text-xs font-semibold text-blue-300 hover:underline">
                Explore Recruiter Tools →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Job Opportunities Preview */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Entry-Level & Internship Opportunities
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Curated demonstration roles across Machine Learning, AI Engineering, Data Analytics, and Python—plus
                live recruiter listings.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Search all jobs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {featuredJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {job.company} · {job.location}
                    </span>
                    <span className="font-medium text-slate-600">Sample / Demonstration</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">{job.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {job.jobType} · {job.experienceLevel} · {job.salaryRange}
                  </p>
                  <p className="mt-3 text-sm text-slate-600">
                    Required skills: {job.requiredSkills.join(', ')}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                  <span className="text-xs text-slate-500">{job.category}</span>
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>View & Check Match</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          From First Script to Technical Interview
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm leading-relaxed text-slate-700">
              “Before using SkillBridge-AI, I knew basic Python syntax but had no idea which ML topics
              employers tested. Completing the Machine Learning roadmap, taking three timed quizzes, and closing my
              scikit-learn gap lifted my role match from 45% to 88% in five weeks.”
            </p>
            <div className="mt-6 flex items-center gap-3.5 border-t border-slate-100 pt-4">
              <img
                src="/images/avatar_learner_maya_1794952273182.jpg"
                alt="Maya Patel portrait"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">Maya Patel</p>
                <p className="text-xs text-slate-500">Computer Science Undergraduate · University of Texas</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm leading-relaxed text-slate-700">
              “The Resume Analyzer spotted that my PDF resume omitted evaluation metrics and FastAPI keywords even
              though I had built them in my capstone. After editing my extracted profile and completing two Generative
              AI mini projects, I landed three entry-level interviews.”
            </p>
            <div className="mt-6 flex items-center gap-3.5 border-t border-slate-100 pt-4">
              <img
                src="/images/avatar_engineer_marcus_1794952273426.jpg"
                alt="Marcus Chen portrait"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">Marcus Chen</p>
                <p className="text-xs text-slate-500">Associate Data Scientist · Pacific Retail Insights</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#0B1120] text-slate-300">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="text-base font-bold text-white">SkillBridge-AI</p>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                An AI-powered skill development, assessment, resume intelligence, and career matching platform for
                learners, job seekers, and recruiters.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Platform</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>
                  <button type="button" onClick={() => setModalView('about')} className="hover:text-white">
                    About
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setModalView('contact')} className="hover:text-white">
                    Contact
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setModalView('privacy')} className="hover:text-white">
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Community</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>
                  <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <Link href="/auth/login" className="hover:text-white">
                    Demo Accounts
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-500">
            © 2026 SkillBridge-AI. Sample job listings are clearly labeled for demonstration alongside live recruiter posts.
          </div>
        </div>
      </footer>

      {/* Footer Info Modals */}
      {modalView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-semibold">
                {modalView === 'about'
                  ? 'About SkillBridge-AI'
                  : modalView === 'contact'
                    ? 'Contact Our Team'
                    : 'Privacy Policy & Candidate Consent'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setModalView(null);
                  setContactSubmitted(false);
                }}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalView === 'about' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  SkillBridge-AI helps beginners bridge the gap between foundational coding tutorials and real
                  technical job requirements.
                </p>
                <p>
                  All skill match scores are calculated using a transparent formula combining core required skills
                  (80% weight) and preferred skills (20% weight), augmented by Gemini AI career explanations.
                </p>
              </div>
            )}

            {modalView === 'privacy' && (
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Candidate profiles, uploaded resumes, and quiz results remain private by default unless you explicitly
                  enable the &ldquo;Share my profile with verified recruiters&rdquo; toggle in your Profile or Resume Analyzer.
                </p>
                <p>
                  Uploaded PDF and DOCX resumes are parsed securely on the server. Gemini API keys remain strictly on
                  server routes and are never exposed to client browsers.
                </p>
              </div>
            )}

            {modalView === 'contact' && (
              <div className="mt-4">
                {contactSubmitted ? (
                  <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>Thank you! Your inquiry has been recorded for our platform support team.</span>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setContactSubmitted(true);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Your Email</label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Message</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="How can we help?"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
