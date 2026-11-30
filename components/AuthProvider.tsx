'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  JobApplication,
  PublicUser,
  QuizResult,
  ResumeAnalysis,
  SkillProgressRecord,
} from '@/lib/types';

interface AuthContextValue {
  user: PublicUser | null;
  progress: SkillProgressRecord | null;
  quizResults: QuizResult[];
  resumes: ResumeAnalysis[];
  savedJobIds: string[];
  applications: (JobApplication & {
    jobTitle?: string;
    company?: string;
    location?: string;
    jobType?: string;
    isDemo?: boolean;
  })[];
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  mergedSkills: string[];
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [progress, setProgress] = useState<SkillProgressRecord | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [resumes, setResumes] = useState<ResumeAnalysis[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<AuthContextValue['applications']>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
      setProgress(data.progress ?? null);
      setQuizResults(data.quizResults ?? []);
      setResumes(data.resumes ?? []);
      setSavedJobIds(data.savedJobIds ?? []);
      setApplications(data.applications ?? []);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setUser(data.user ?? null);
          setProgress(data.progress ?? null);
          setQuizResults(data.quizResults ?? []);
          setResumes(data.resumes ?? []);
          setSavedJobIds(data.savedJobIds ?? []);
          setApplications(data.applications ?? []);
        } else {
          setUser(null);
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setProgress(null);
    setQuizResults([]);
    setResumes([]);
    setSavedJobIds([]);
    setApplications([]);
  }, []);

  const latestResume = resumes[0];
  const mergedSkills = Array.from(
    new Set([
      ...(user?.skills ?? []),
      ...(latestResume?.technicalSkills ?? []),
      ...(latestResume?.programmingLanguages ?? []),
    ])
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        progress,
        quizResults,
        resumes,
        savedJobIds,
        applications,
        loading,
        refresh,
        logout,
        mergedSkills,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
