import { SKILL_TRACKS } from './skills-data';
import { JobListing, MatchBreakdown, SkillGapReport } from './types';

const SKILL_ALIASES: Record<string, string> = {
  py: 'python',
  'python programming': 'python',
  python3: 'python',
  ml: 'machine learning',
  sklearn: 'scikit-learn',
  'scikit learn': 'scikit-learn',
  dl: 'deep learning',
  tf: 'tensorflow',
  torch: 'pytorch',
  'natural language processing': 'nlp',
  'natural language processing (nlp)': 'nlp',
  cv: 'computer vision',
  llm: 'llms',
  'large language models': 'llms',
  genai: 'generative ai',
  'generative ai and large language models (llms)': 'generative ai',
  'gemini': 'gemini api',
  postgres: 'sql',
  postgresql: 'sql',
  mysql: 'sql',
  sqlite: 'sql',
  ts: 'typescript',
  js: 'javascript',
  'rest api': 'apis',
  'rest apis': 'apis',
  'fastapi': 'fastapi',
  'data analysis': 'data analytics',
  'ab testing': 'a/b testing',
  'a/b tests': 'a/b testing',
  'huggingface': 'hugging face',
  'transformers': 'transformers',
  'neural net': 'neural networks',
  'neural network': 'neural networks',
};

export function normalizeSkillToken(skill: string): string {
  const cleaned = skill.trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] ?? cleaned;
}

export function expandCandidateSkillSet(skills: string[]): Set<string> {
  const set = new Set<string>();
  for (const raw of skills) {
    const norm = normalizeSkillToken(raw);
    if (!norm) continue;
    set.add(norm);

    // Semantic parent inferences grounded in curriculum hierarchy
    if (norm === 'scikit-learn' || norm === 'xgboost') set.add('machine learning');
    if (norm === 'pytorch' || norm === 'tensorflow') set.add('deep learning');
    if (norm === 'llms' || norm === 'rag' || norm === 'prompt engineering') set.add('generative ai');
    if (norm === 'generative ai') set.add('llms');
    if (norm === 'hugging face' || norm === 'spacy' || norm === 'ner') set.add('nlp');
    if (norm === 'opencv' || norm === 'yolo' || norm === 'object detection') set.add('computer vision');
    if (norm === 'pandas' || norm === 'numpy') set.add('data science');
    if (norm === 'tableau' || norm === 'power bi' || norm === 'excel') set.add('data analytics');
    if (norm === 'fastapi' || norm === 'pytest') set.add('python');
  }
  return set;
}

export function mapSkillToTrack(skillName: string): { slug: string; title: string } {
  const norm = normalizeSkillToken(skillName);

  for (const track of SKILL_TRACKS) {
    const keywords = track.coreKeywords.map(normalizeSkillToken);
    if (
      normalizeSkillToken(track.title) === norm ||
      normalizeSkillToken(track.shortTitle) === norm ||
      keywords.includes(norm)
    ) {
      return { slug: track.slug, title: track.title };
    }
  }

  if (norm.includes('sql') || norm.includes('tableau') || norm.includes('excel') || norm.includes('kpi') || norm.includes('visual')) {
    return { slug: 'data-analytics', title: 'Data Analytics' };
  }
  if (norm.includes('docker') || norm.includes('api') || norm.includes('rag') || norm.includes('eval') || norm.includes('vector')) {
    return { slug: 'ai-engineering', title: 'AI Engineering' };
  }
  if (norm.includes('typescript') || norm.includes('git') || norm.includes('test')) {
    return { slug: 'python-programming', title: 'Python Programming' };
  }

  return { slug: 'machine-learning', title: 'Machine Learning' };
}

export function calculateJobMatch(candidateSkills: string[], job: JobListing): MatchBreakdown {
  const expandedCandidate = expandCandidateSkillSet(candidateSkills);

  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of job.requiredSkills) {
    const normReq = normalizeSkillToken(req);
    if (expandedCandidate.has(normReq)) {
      matchingSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const matchingPreferred: string[] = [];
  for (const pref of job.preferredSkills) {
    if (expandedCandidate.has(normalizeSkillToken(pref))) {
      matchingPreferred.push(pref);
    }
  }

  const reqTotal = Math.max(job.requiredSkills.length, 1);
  const prefTotal = Math.max(job.preferredSkills.length, 1);

  const coreRatio = matchingSkills.length / reqTotal;
  const prefRatio = job.preferredSkills.length > 0 ? matchingPreferred.length / prefTotal : coreRatio;

  // Transparent weighted formula: 80% required skills + 20% preferred skills
  const rawScore = coreRatio * 80 + prefRatio * 20;
  const matchPercentage = Math.min(100, Math.round(rawScore));

  const formulaSummary = `${matchingSkills.length}/${job.requiredSkills.length} required skills (80% weight) + ${matchingPreferred.length}/${job.preferredSkills.length} preferred skills (20% weight)`;

  const prioritySkillToLearn = missingSkills.length > 0 ? missingSkills[0] : null;

  let recommendation = '';
  if (missingSkills.length === 0) {
    recommendation = `You meet all ${job.requiredSkills.length} core requirements for ${job.title}. Highlight your matching projects and apply now.`;
  } else {
    const focus = missingSkills.slice(0, 2).join(' and ');
    recommendation = `Learn ${focus} to raise your readiness for ${job.title} (${missingSkills.length} required skill gap${missingSkills.length > 1 ? 's' : ''} remaining).`;
  }

  return {
    job,
    matchPercentage,
    matchingSkills,
    missingSkills,
    matchingPreferred,
    formulaSummary,
    recommendation,
    prioritySkillToLearn,
  };
}

export function rankJobsForCandidate(candidateSkills: string[], jobs: JobListing[]): MatchBreakdown[] {
  return jobs
    .filter((j) => j.status === 'Active')
    .map((job) => calculateJobMatch(candidateSkills, job))
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
}

export function buildSkillGapReport(
  candidateSkills: string[],
  targetRoleTitle: string,
  requiredSkills: string[]
): SkillGapReport {
  const expanded = expandCandidateSkillSet(candidateSkills);
  const matchedSkills: string[] = [];
  const missingEntries: SkillGapReport['missingSkills'] = [];

  requiredSkills.forEach((req, idx) => {
    if (expanded.has(normalizeSkillToken(req))) {
      matchedSkills.push(req);
    } else {
      const track = mapSkillToTrack(req);
      const priority: 'High' | 'Medium' | 'Low' = idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low';
      missingEntries.push({
        skill: req,
        priority,
        recommendedTrackSlug: track.slug,
        recommendedTrackTitle: track.title,
        reason: `Core competency requested for ${targetRoleTitle} roles.`,
      });
    }
  });

  const matchPercentage = requiredSkills.length
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0;

  const seenTracks = new Set<string>();
  const roadmap: SkillGapReport['roadmap'] = [];
  missingEntries.forEach((entry, i) => {
    if (!seenTracks.has(entry.recommendedTrackSlug)) {
      seenTracks.add(entry.recommendedTrackSlug);
      roadmap.push({
        phase: `Phase 0${roadmap.length + 1}`,
        title: `Complete ${entry.recommendedTrackTitle} (${entry.skill})`,
        duration: i === 0 ? 'Week 1–2' : i === 1 ? 'Week 3–4' : 'Week 5–6',
        trackSlug: entry.recommendedTrackSlug,
      });
    }
  });

  return {
    targetRoleTitle,
    matchPercentage,
    candidateSkills,
    requiredSkills,
    matchedSkills,
    missingSkills: missingEntries,
    roadmap,
  };
}
