import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  applicationName: 'SkillBridge-AI',
  metadataBase: new URL(
    process.env.APP_URL && process.env.APP_URL.startsWith('http')
      ? process.env.APP_URL
      : 'http://localhost:3000'
  ),
  title: 'SkillBridge-AI',
  description:
    'Develop in-demand technical skills across 10 structured AI & data tracks, validate mastery with Gemini quizzes, analyze your resume, and match transparently with technical roles.',
  openGraph: {
    siteName: 'SkillBridge-AI',
    title: 'SkillBridge-AI — Turn Your Skills Into Your Career',
    description:
      'Structured AI & engineering learning paths, interactive assessments, resume analysis, skill gap diagnostics, and transparent job matching.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SkillBridge-AI',
    description:
      'AI-powered skill development, assessment, resume analysis, and career matching platform.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${dmSans.variable} ${jetbrains.variable}`}>
      <body suppressHydrationWarning className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
