'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/components/AuthProvider';
import { SKILL_TRACKS } from '@/lib/skills-data';

const CATEGORIES = [
  'All',
  'Programming & Foundations',
  'Data & Analytics',
  'Machine Learning & AI',
  'Specialized AI Systems',
] as const;

export default function SkillsCatalogPage() {
  const { progress } = useAuth();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const completedSet = useMemo(() => new Set(progress?.completedLessonIds ?? []), [progress]);

  const filteredTracks = useMemo(() => {
    return SKILL_TRACKS.filter((track) => {
      const matchesCat = selectedCategory === 'All' || track.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        track.title.toLowerCase().includes(q) ||
        track.tagline.toLowerCase().includes(q) ||
        track.coreKeywords.some((k) => k.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <AppShell
      title="Skill Development Paths"
      subtitle="10 structured learning tracks from Beginner to Advanced with tutorials, code, resources, and assessments"
    >
      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills, libraries, or topics (e.g., Python, PyTorch, SQL, RAG)..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {category === 'All' ? 'All 10 Tracks' : category}
            </button>
          ))}
        </div>
      </div>

      {/* Tracks Grid */}
      {filteredTracks.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-800">No skill tracks match &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
            }}
            className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredTracks.map((track) => {
            const doneCount = track.lessons.filter((l) => completedSet.has(l.id)).length;
            const pct = Math.round((doneCount / track.lessons.length) * 100);

            return (
              <div
                key={track.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#2563EB]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      <span className="font-mono font-semibold text-[#2563EB]">{track.number}</span> · {track.category}
                    </span>
                    <span className="font-mono tabular-nums">{track.estimatedHours}h total</span>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{track.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{track.tagline}</p>

                  <p className="mt-3 text-xs text-slate-500">
                    Keywords: {track.coreKeywords.slice(0, 5).join(' · ')}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                    <span>
                      Progress: {doneCount}/{track.lessons.length} modules
                    </span>
                    <span className="font-mono font-semibold">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <Link
                      href={`/quizzes?skill=${track.slug}`}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Take Skill Test
                    </Link>
                    <Link
                      href={`/skills/${track.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                    >
                      <span>Open Learning Path</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
