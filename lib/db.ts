import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { DEMO_JOBS } from './jobs-data';
import {
  JobApplication,
  JobListing,
  PublicUser,
  QuizResult,
  ResumeAnalysis,
  SkillProgressRecord,
  UserProfile,
} from './types';

export interface DatabaseSchema {
  users: UserProfile[];
  jobs: JobListing[];
  applications: JobApplication[];
  savedJobs: Record<string, string[]>; // userId -> jobIds[]
  quizResults: QuizResult[];
  progress: Record<string, SkillProgressRecord>;
  resumes: ResumeAnalysis[];
  passwordResets: { email: string; code: string; expiresAt: number }[];
}

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const TMP_DATA_DIR = path.join(os.tmpdir(), 'skill-bridge-data');

let memoryDb: DatabaseSchema | null = null;
let resolvedDbPath: string | null = null;

function buildSeedDatabase(): DatabaseSchema {
  const demoPassHash = bcrypt.hashSync('DemoPass123!', 10);
  const now = new Date().toISOString();

  const users: UserProfile[] = [
    {
      id: 'user-learner-demo',
      name: 'Maya Patel',
      email: 'learner@skillmatcher.demo',
      passwordHash: demoPassHash,
      role: 'learner',
      headline: 'Aspiring Machine Learning & Python Developer',
      location: 'Austin, TX',
      bio: 'Computer science sophomore transitioning from Python scripting to applied machine learning and SQL analytics.',
      education: 'B.S. Computer Science, University of Texas (Expected 2027)',
      experienceSummary: 'Completed 2 academic data projects and campus Python tutoring.',
      skills: ['Python', 'NumPy', 'Pandas', 'SQL', 'Machine Learning', 'Git'],
      targetRole: 'Junior Machine Learning Engineer',
      shareWithRecruiters: true,
      learningHours: 28.5,
      createdAt: '2026-10-01T10:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'user-seeker-demo',
      name: 'Jordan Lee',
      email: 'seeker@skillmatcher.demo',
      passwordHash: demoPassHash,
      role: 'job_seeker',
      headline: 'Entry-Level AI & Data Engineer',
      location: 'San Francisco, CA',
      bio: 'Recent data science graduate focused on building RAG services, scikit-learn models, and FastAPI backends.',
      education: 'B.S. Data Science, UC Davis (2026)',
      experienceSummary: '6-month data engineering internship building ETL jobs in Python and SQL.',
      skills: ['Python', 'SQL', 'Pandas', 'Machine Learning', 'scikit-learn', 'APIs', 'Generative AI', 'LLMs'],
      targetRole: 'Junior Generative AI Engineer',
      shareWithRecruiters: true,
      learningHours: 46,
      createdAt: '2026-09-18T10:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'user-recruiter-demo',
      name: 'Elena Vance',
      email: 'recruiter@skillmatcher.demo',
      passwordHash: demoPassHash,
      role: 'recruiter',
      headline: 'Technical Talent Lead at Northstar Analytics Labs',
      location: 'San Francisco, CA',
      bio: 'Hiring early-career Python, Machine Learning, Data Analytics, and AI Engineering talent.',
      education: 'M.S. Industrial Psychology',
      experienceSummary: '8 years recruiting early-career ML and AI engineers.',
      skills: ['Technical Recruiting', 'ML Hiring', 'Skill Assessment'],
      targetRole: 'Hiring Manager',
      companyName: 'Northstar Analytics Labs',
      companyRole: 'Lead Technical Recruiter',
      shareWithRecruiters: false,
      learningHours: 4,
      createdAt: '2026-09-10T10:00:00.000Z',
      updatedAt: now,
    },
  ];

  const liveRecruiterJob: JobListing = {
    id: 'live-job-101',
    title: 'Applied AI Engineer (New Grad)',
    company: 'Northstar Analytics Labs',
    category: 'AI Engineer',
    location: 'San Francisco, CA (Hybrid)',
    jobType: 'Full-Time',
    experienceLevel: 'Entry-Level',
    salaryRange: '$110,000 – $132,000 / yr',
    requiredSkills: ['Python', 'AI Engineering', 'APIs', 'LLMs', 'SQL'],
    preferredSkills: ['TypeScript', 'RAG', 'Evaluations', 'FastAPI'],
    qualifications: [
      'Portfolio project integrating structured LLM outputs with a backend API',
      'Clean SQL and Python fundamentals',
    ],
    description:
      'Build internal evaluation tools, grounded customer copilots, and automated resume-matching pipelines alongside our applied AI group.',
    postedAt: '2026-11-16',
    isDemo: false,
    recruiterId: 'user-recruiter-demo',
    status: 'Active',
  };

  const progress: Record<string, SkillProgressRecord> = {
    'user-learner-demo': {
      userId: 'user-learner-demo',
      completedLessonIds: ['py-b1', 'py-i1', 'ml-b1', 'da-b1'],
      exploredSkillSlugs: ['python-programming', 'machine-learning', 'data-analytics', 'data-science'],
      updatedAt: now,
    },
    'user-seeker-demo': {
      userId: 'user-seeker-demo',
      completedLessonIds: ['py-b1', 'py-i1', 'py-a1', 'ml-b1', 'ml-i1', 'aie-b1', 'llm-b1'],
      exploredSkillSlugs: ['python-programming', 'machine-learning', 'ai-engineering', 'generative-ai-llms'],
      updatedAt: now,
    },
  };

  const quizResults: QuizResult[] = [
    {
      id: 'quiz-seed-1',
      userId: 'user-learner-demo',
      skillSlug: 'python-programming',
      skillTitle: 'Python Programming',
      difficulty: 'Beginner',
      score: 4,
      totalQuestions: 5,
      percentage: 80,
      performanceLevel: 'Proficient',
      weakTopics: ['Async I/O'],
      recommendedTopics: ['Dataclasses & Exception Handling', 'Unit Testing with pytest'],
      timeSpentSeconds: 245,
      completedAt: '2026-11-13T16:20:00.000Z',
    },
    {
      id: 'quiz-seed-2',
      userId: 'user-learner-demo',
      skillSlug: 'machine-learning',
      skillTitle: 'Machine Learning',
      difficulty: 'Beginner',
      score: 3,
      totalQuestions: 5,
      percentage: 60,
      performanceLevel: 'Developing',
      weakTopics: ['Cross-Validation', 'Overfitting Prevention'],
      recommendedTopics: ['Data Splitting Discipline', 'F1 & Precision-Recall'],
      timeSpentSeconds: 310,
      completedAt: '2026-11-15T14:10:00.000Z',
    },
    {
      id: 'quiz-seed-3',
      userId: 'user-seeker-demo',
      skillSlug: 'generative-ai-llms',
      skillTitle: 'Generative AI and Large Language Models (LLMs)',
      difficulty: 'Intermediate',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      performanceLevel: 'Advanced Mastery',
      weakTopics: [],
      recommendedTopics: ['LoRA Fine-Tuning', 'Safety Evaluations'],
      timeSpentSeconds: 215,
      completedAt: '2026-11-15T18:45:00.000Z',
    },
  ];

  const resumes: ResumeAnalysis[] = [
    {
      id: 'resume-seed-1',
      userId: 'user-learner-demo',
      fileName: 'Maya_Patel_Resume_Sample.pdf',
      fileType: 'pdf',
      uploadedAt: '2026-11-14T11:30:00.000Z',
      candidateName: 'Maya Patel',
      email: 'learner@skillmatcher.demo',
      education: ['B.S. Computer Science, University of Texas (Expected 2027)'],
      technicalSkills: ['Python', 'NumPy', 'Pandas', 'SQL', 'Machine Learning', 'Git'],
      programmingLanguages: ['Python', 'SQL'],
      projects: ['Customer Churn Notebook using scikit-learn', 'Campus Tutoring Scheduler CLI'],
      certifications: ['CS50P Python Certificate'],
      experience: ['Peer Python Lab Tutor (2025–2026)'],
      achievements: ['Dean’s List 2025', 'Top 10% Campus Hackathon'],
      strengths: [
        'Strong foundational Python and Pandas data manipulation skills',
        'Clean academic project showing supervised ML evaluation',
      ],
      missingSkills: ['Deep Learning', 'TensorFlow', 'PyTorch', 'Docker'],
      improvementSuggestions: [
        'Add quantified accuracy or latency metrics to your Customer Churn project bullet.',
        'Complete a Deep Learning mini project using PyTorch or TensorFlow to qualify for ML Engineer roles.',
      ],
      atsRecommendations: [
        'Include standard section headings: Education, Technical Skills, Projects, Experience.',
        'Mirror exact keywords such as scikit-learn and REST APIs where applicable.',
      ],
      suitableJobRoles: ['Junior Machine Learning Engineer', 'Entry-Level Data Analyst', 'Junior Python Backend Developer'],
      summary: 'Strong early-career Python and analytics foundation ready to expand into Deep Learning and API deployment.',
    },
    {
      id: 'resume-seed-2',
      userId: 'user-seeker-demo',
      fileName: 'Jordan_Lee_Resume_Sample.pdf',
      fileType: 'pdf',
      uploadedAt: '2026-11-15T09:15:00.000Z',
      candidateName: 'Jordan Lee',
      email: 'seeker@skillmatcher.demo',
      education: ['B.S. Data Science, UC Davis (2026)'],
      technicalSkills: ['Python', 'SQL', 'Pandas', 'Machine Learning', 'scikit-learn', 'APIs', 'Generative AI', 'LLMs'],
      programmingLanguages: ['Python', 'SQL', 'TypeScript'],
      projects: ['Grounded RAG Docs Search Engine', 'Retail Demand Forecaster in scikit-learn'],
      certifications: ['Hugging Face NLP Course Completion'],
      experience: ['Data Engineering Intern — Pacific Retail Insights (6 months)'],
      achievements: ['Reduced ETL runtime by 34% using vectorized Pandas pipelines'],
      strengths: [
        'Practical internship experience with Python ETL and SQL',
        'Demonstrated LLM and API integration skills',
      ],
      missingSkills: ['RAG', 'Prompt Engineering', 'Vector Databases', 'Evaluations'],
      improvementSuggestions: [
        'Explicitly list RAG and Prompt Engineering evaluation metrics on your Docs Search Engine project.',
      ],
      atsRecommendations: [
        'Place technical stack tags clearly beneath each project title for fast recruiter scanning.',
      ],
      suitableJobRoles: ['Applied AI Engineer (New Grad)', 'Junior Generative AI Engineer', 'Associate Data Scientist'],
      summary: 'Job-ready data & AI graduate with internship experience and strong Python/LLM API fundamentals.',
    },
  ];

  const applications: JobApplication[] = [
    {
      id: 'app-seed-1',
      jobId: 'live-job-101',
      userId: 'user-seeker-demo',
      candidateName: 'Jordan Lee',
      candidateEmail: 'seeker@skillmatcher.demo',
      coverNote: 'Built a grounded RAG documentation assistant with Python APIs and structured JSON outputs during my capstone.',
      matchScore: 70,
      matchingSkills: ['Python', 'APIs', 'LLMs', 'SQL'],
      missingSkills: ['AI Engineering'],
      status: 'Shortlisted',
      shortlisted: true,
      appliedAt: '2026-11-16T10:15:00.000Z',
      updatedAt: '2026-11-16T15:00:00.000Z',
    },
    {
      id: 'app-seed-2',
      jobId: 'demo-job-1',
      userId: 'user-learner-demo',
      candidateName: 'Maya Patel',
      candidateEmail: 'learner@skillmatcher.demo',
      coverNote: 'Completed Python and ML fundamentals and eager to grow into production ML pipelines.',
      matchScore: 64,
      matchingSkills: ['Python', 'Machine Learning', 'SQL', 'Pandas'],
      missingSkills: ['scikit-learn'],
      status: 'Under Review',
      shortlisted: false,
      appliedAt: '2026-11-15T12:00:00.000Z',
      updatedAt: '2026-11-15T12:00:00.000Z',
    },
  ];

  return {
    users,
    jobs: [liveRecruiterJob, ...DEMO_JOBS],
    applications,
    savedJobs: {
      'user-learner-demo': ['demo-job-1', 'demo-job-3'],
      'user-seeker-demo': ['live-job-101', 'demo-job-9'],
    },
    quizResults,
    progress,
    resumes,
    passwordResets: [],
  };
}

function getWritableDbPath(): string | null {
  if (resolvedDbPath) return resolvedDbPath;

  const candidates = process.env.VERCEL
    ? [TMP_DATA_DIR]
    : [LOCAL_DATA_DIR, TMP_DATA_DIR];

  for (const dir of candidates) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const dbFile = path.join(dir, 'db.json');
      if (!fs.existsSync(dbFile)) {
        const seed = memoryDb ?? buildSeedDatabase();
        memoryDb = seed;
        fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), 'utf-8');
      } else {
        fs.accessSync(dir, fs.constants.W_OK);
      }
      resolvedDbPath = dbFile;
      return resolvedDbPath;
    } catch {
      continue;
    }
  }
  return null;
}

export function readDb(): DatabaseSchema {
  const dbPath = getWritableDbPath();
  if (dbPath) {
    try {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      memoryDb = parsed;
      return parsed;
    } catch {
      // Fall back to in-memory seed if file read fails
    }
  }
  if (!memoryDb) {
    memoryDb = buildSeedDatabase();
  }
  return memoryDb;
}

export function writeDb(data: DatabaseSchema): void {
  memoryDb = data;
  const dbPath = getWritableDbPath();
  if (!dbPath) return;

  try {
    const tempPath = `${dbPath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, dbPath);
  } catch {
    // Keep updated in-memory copy when filesystem is read-only
  }
}

export function toPublicUser(user: UserProfile): PublicUser {
  const { passwordHash: _removed, ...rest } = user;
  void _removed;
  return rest;
}
