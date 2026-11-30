'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  FileText,
  GitCompare,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from './AuthProvider';

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

interface SidebarContentProps {
  pathname: string;
  user: ReturnType<typeof useAuth>['user'];
  roleLabel: string;
  navItems: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
  onCloseMobile: () => void;
  onLogout: () => void;
}

function SidebarContent({
  pathname,
  user,
  roleLabel,
  navItems,
  onCloseMobile,
  onLogout,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-[#0B1120] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <Link href="/" className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          SkillBridge-AI
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        {user ? (
          <div className="space-y-3">
            <Link
              href="/profile"
              onClick={onCloseMobile}
              className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-slate-800/70"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E293B] text-sm font-semibold text-white">
                {user.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{roleLabel}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">Sign in to save progress, quizzes, and applications.</p>
            <Link
              href="/auth/login"
              className="block w-full rounded-lg bg-[#2563EB] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Sign In / Demo Accounts
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/skills', label: 'Skill Paths', icon: BookOpen },
    { href: '/quizzes', label: 'Skill Quizzes', icon: ClipboardCheck },
    { href: '/assistant', label: 'AI Assistant', icon: MessageSquare },
    { href: '/jobs', label: 'Job Research', icon: Briefcase },
    { href: '/resume', label: 'Resume Analyzer', icon: FileText },
    { href: '/matching', label: 'Job Matching', icon: GitCompare },
    { href: '/skill-gap', label: 'Skill Gap Analysis', icon: BarChart3 },
    { href: '/recruiter', label: 'Recruiter Hub', icon: Building2 },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  const roleLabel =
    user?.role === 'recruiter'
      ? 'Recruiter'
      : user?.role === 'job_seeker'
        ? 'Job Seeker'
        : user?.role === 'learner'
          ? 'Learner'
          : 'Guest Explorer';

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            pathname={pathname}
            user={user}
            roleLabel={roleLabel}
            navItems={navItems}
            onCloseMobile={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-64 max-w-[80vw]">
            <SidebarContent
              pathname={pathname}
              user={user}
              roleLabel={roleLabel}
              navItems={navItems}
              onCloseMobile={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">{title}</h1>
              {subtitle && <p className="hidden truncate text-xs text-slate-500 sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <UserCircle className="h-4 w-4 text-slate-500" />
                <span>{roleLabel}</span>
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
