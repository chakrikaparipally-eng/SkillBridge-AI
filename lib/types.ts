export type UserRole = 'learner' | 'job_seeker' | 'recruiter';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type JobType = 'Internship' | 'Full-Time' | 'Part-Time' | 'Remote';

export type ExperienceLevel = 'Internship' | 'Entry-Level' | 'Mid-Level';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview'
  | 'Offer'
  | 'Declined';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  headline: string;
  location: string;
  bio: string;
  education: string;
  experienceSummary: string;
  skills: string[];
  targetRole: string;
  companyName?: string;
  companyRole?: string;
  shareWithRecruiters: boolean;
  learningHours: number;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<UserProfile, 'passwordHash'>;

export interface SkillLesson {
  id: string;
  title: string;
  level: SkillLevel;
  durationMinutes: number;
  summary: string;
  explanation: string;
  practicalExample: string;
  codeExample?: string;
  codeLanguage?: string;
}

export interface SkillResource {
  title: string;
  provider: string;
  type: 'YouTube' | 'Documentation' | 'Free Course';
  url: string;
  description: string;
}

export interface SkillProject {
  title: string;
  tier: 'Mini Project' | 'Final Capstone';
  estimatedHours: number;
  description: string;
  deliverables: string[];
}

export interface SkillTrack {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  category: 'Programming & Foundations' | 'Data & Analytics' | 'Machine Learning & AI' | 'Specialized AI Systems';
  tagline: string;
  introduction: string;
  prerequisites: string[];
  coreKeywords: string[];
  realWorldApplications: string[];
  roadmapSteps: {
    step: string;
    level: SkillLevel;
    focus: string;
    outcome: string;
  }[];
  lessons: SkillLesson[];
  resources: SkillResource[];
  practiceExercises: {
    title: string;
    level: SkillLevel;
    prompt: string;
    hint: string;
  }[];
  projects: SkillProject[];
  estimatedHours: number;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'true_false' | 'coding';
  topic: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  id: string;
  userId: string;
  skillSlug: string;
  skillTitle: string;
  difficulty: SkillLevel;
  score: number;
  totalQuestions: number;
  percentage: number;
  performanceLevel: 'Foundational' | 'Developing' | 'Proficient' | 'Advanced Mastery';
  weakTopics: string[];
  recommendedTopics: string[];
  timeSpentSeconds: number;
  completedAt: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  uploadedAt: string;
  candidateName: string;
  email: string;
  education: string[];
  technicalSkills: string[];
  programmingLanguages: string[];
  projects: string[];
  certifications: string[];
  experience: string[];
  achievements: string[];
  strengths: string[];
  missingSkills: string[];
  improvementSuggestions: string[];
  atsRecommendations: string[];
  suitableJobRoles: string[];
  summary: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  category: string;
  location: string;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  salaryRange: string;
  requiredSkills: string[];
  preferredSkills: string[];
  qualifications: string[];
  description: string;
  postedAt: string;
  isDemo: boolean;
  recruiterId?: string;
  status: 'Active' | 'Paused' | 'Closed';
}

export interface JobApplication {
  id: string;
  jobId: string;
  userId: string;
  candidateName: string;
  candidateEmail: string;
  coverNote: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  status: ApplicationStatus;
  shortlisted: boolean;
  appliedAt: string;
  updatedAt: string;
}

export interface SkillProgressRecord {
  userId: string;
  completedLessonIds: string[];
  exploredSkillSlugs: string[];
  updatedAt: string;
}

export interface MatchBreakdown {
  job: JobListing;
  matchPercentage: number;
  matchingSkills: string[];
  missingSkills: string[];
  matchingPreferred: string[];
  formulaSummary: string;
  recommendation: string;
  prioritySkillToLearn: string | null;
}

export interface SkillGapReport {
  targetRoleTitle: string;
  matchPercentage: number;
  candidateSkills: string[];
  requiredSkills: string[];
  matchedSkills: string[];
  missingSkills: {
    skill: string;
    priority: 'High' | 'Medium' | 'Low';
    recommendedTrackSlug: string;
    recommendedTrackTitle: string;
    reason: string;
  }[];
  roadmap: {
    phase: string;
    title: string;
    duration: string;
    trackSlug: string;
  }[];
}
