# SkillBridge-AI

AI-powered technical skill development, interactive assessment, PDF/DOCX resume analysis, and transparent skill-to-job matching platform for learners, job seekers, and recruiters.

## Features

- **10 Technical Learning Tracks**: Python Programming, Machine Learning, Artificial Intelligence, AI Engineering, Data Science, Data Analytics, Deep Learning, NLP, Computer Vision, and Generative AI & LLMs.
- **Interactive Gemini Quizzes**: Timed MCQ, True/False, and coding assessments with score history and topic recommendations.
- **AI Learning Assistant**: Context-aware technical mentor powered by Gemini AI.
- **PDF & DOCX Resume Analyzer**: Server-side extraction of skills, projects, ATS recommendations, and role suggestions.
- **Skill-to-Job Matching & Skill Gap Analysis**: Transparent weighted scoring (80% required skills + 20% preferred skills) and learning gap diagnostics.
- **Recruiter Hub**: Consent-first candidate discovery and job posting workspace.

## Local Development

```bash
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3000`.

## Deployment

This is a full-stack Next.js application with server-side API routes (`/api/*`) and requires a Node.js/Next.js host (it cannot run on static GitHub Pages).

1. Push this repository to GitHub (e.g., `SkillBridge-AI`).
2. Import the repository on **Vercel** (`https://vercel.com`).
3. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy.
