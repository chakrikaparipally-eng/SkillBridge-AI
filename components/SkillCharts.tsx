'use client';

import React from 'react';

export function MatchRadialGauge({ percentage, label = 'Match' }: { percentage: number; label?: string }) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor = clamped >= 75 ? '#2563EB' : clamped >= 50 ? '#6D28D9' : '#64748B';

  return (
    <div className="relative inline-flex h-20 w-20 shrink-0 items-center justify-center">
      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-label={`${clamped}% ${label}`}>
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-bold text-slate-900 tabular-nums">{clamped}%</span>
        <span className="text-[10px] font-medium text-slate-500">{label}</span>
      </div>
    </div>
  );
}

export function SkillProficiencyBars({
  items,
}: {
  items: { label: string; percentage: number; detail: string }[];
}) {
  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-slate-800">{item.label}</span>
            <span className="shrink-0 font-mono text-slate-500 tabular-nums">
              {item.percentage}% · {item.detail}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(4, item.percentage))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WeeklyQuizBarChart({
  data,
}: {
  data: { label: string; score: number }[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500">
        Complete a skill quiz to visualize your assessment trajectory.
      </div>
    );
  }

  return (
    <div className="flex h-44 items-end gap-3 pt-4">
      {data.map((entry, idx) => (
        <div key={`${entry.label}-${idx}`} className="flex flex-1 flex-col items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
            {entry.score}%
          </span>
          <div className="flex h-28 w-full max-w-[44px] items-end rounded-md bg-slate-100 p-1">
            <div
              className="w-full rounded-sm bg-gradient-to-t from-[#2563EB] to-[#6D28D9] transition-all duration-300"
              style={{ height: `${Math.max(10, entry.score)}%` }}
            />
          </div>
          <span className="w-full truncate text-center text-[11px] text-slate-500">{entry.label}</span>
        </div>
      ))}
    </div>
  );
}
