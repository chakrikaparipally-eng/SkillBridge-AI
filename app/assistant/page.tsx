'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { SKILL_TRACKS } from '@/lib/skills-data';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Explain gradient descent in simple beginner terms with a small Python example.',
  'Why am I getting a ValueError: shapes not aligned in NumPy matrix multiplication?',
  'Give me a 4-week beginner study plan for Machine Learning and SQL.',
  'Ask me 3 entry-level technical interview questions and evaluate how to answer them.',
];

function AssistantContent() {
  const searchParams = useSearchParams();
  const initialSkill = searchParams.get('skill') || 'general';
  const [skillSlug, setSkillSlug] = useState(initialSkill);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am your AI Learning Assistant. Select any of the 10 technical skill paths above or ask a question directly—I can simplify concepts, debug Python/SQL errors, generate code examples, build study plans, or help you practice for interviews.',
    },
  ]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;
    setError('');

    const userMsg: ChatMessage = { id: `u-${messages.length + 1}`, role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          skillSlug,
          history: messages.filter((m) => m.id !== 'welcome').map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reach Gemini AI Learning Assistant.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: `a-${prev.length + 1}`, role: 'assistant', content: data.reply },
      ]);
    } catch {
      setError('Network error while contacting AI Learning Assistant.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AppShell
      title="AI Learning Assistant"
      subtitle="Ask beginner questions, debug code errors, generate practice exercises, and plan interviews"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar Controls */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <label className="block text-xs font-semibold text-slate-800">Learning Path Context</label>
            <select
              value={skillSlug}
              onChange={(e) => setSkillSlug(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="general">All 10 Skills & Career Prep</option>
              {SKILL_TRACKS.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.number}. {t.title}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500">
              Setting a track tailors code examples, terminology, and interview questions to that curriculum.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold text-slate-800">Quick Starter Prompts</p>
            <div className="mt-3 space-y-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-left text-xs leading-relaxed text-slate-700 transition-colors hover:border-[#2563EB] hover:bg-blue-50/40"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Chat Window */}
        <div className="flex h-[640px] flex-col rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6D28D9]" />
              <span className="text-sm font-semibold text-slate-900">Gemini Technical Tutor</span>
            </div>
            <button
              type="button"
              onClick={() => setMessages(messages.slice(0, 1))}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Clear thread
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'border border-slate-200 bg-[#F8FAFC] text-slate-800'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
                <span>Thinking through your question...</span>
              </div>
            )}
          </div>

          {error && (
            <div className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-3 border-t border-slate-200 p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question, paste an error traceback, or request a study plan..."
              className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<AppShell title="AI Learning Assistant"><div className="p-6 text-sm text-slate-500">Loading tutor...</div></AppShell>}>
      <AssistantContent />
    </Suspense>
  );
}
