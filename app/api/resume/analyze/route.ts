import crypto from 'node:crypto';
import { Type } from '@google/genai';
import mammoth from 'mammoth';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { readDb, writeDb } from '@/lib/db';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/gemini';
import { ResumeAnalysis } from '@/lib/types';

const RESUME_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    candidateName: { type: Type.STRING },
    email: { type: Type.STRING },
    education: { type: Type.ARRAY, items: { type: Type.STRING } },
    technicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    programmingLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
    projects: { type: Type.ARRAY, items: { type: Type.STRING } },
    certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
    experience: { type: Type.ARRAY, items: { type: Type.STRING } },
    achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    atsRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    suitableJobRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
    summary: { type: Type.STRING },
  },
  required: [
    'candidateName',
    'email',
    'education',
    'technicalSkills',
    'programmingLanguages',
    'projects',
    'certifications',
    'experience',
    'achievements',
    'strengths',
    'missingSkills',
    'improvementSuggestions',
    'atsRecommendations',
    'suitableJobRoles',
    'summary',
  ],
};

export async function POST(request: Request) {
  const user = await getSessionUser();

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const pastedText = formData.get('resumeText');
    const targetRole = (formData.get('targetRole') as string) || user?.targetRole || 'Machine Learning Engineer';

    const ai = getGeminiClient();
    let fileName = 'Pasted_Resume.txt';
    let fileType: 'pdf' | 'docx' | 'txt' = 'txt';
    let geminiContents: Parameters<typeof ai.models.generateContent>[0]['contents'];

    const instructionPrompt = `Analyze this candidate resume carefully for early-career / technical roles (Target Role context: ${targetRole}).
Extract all factual information accurately without fabricating degrees, employers, or skills not present in the resume.
Also provide constructive, actionable resume strengths, missing skills relative to modern AI/Data/Software roles, ATS recommendations, and suitable job roles.`;

    if (file && file instanceof File) {
      if (file.size > 8 * 1024 * 1024) {
        return NextResponse.json({ error: 'Resume file must be smaller than 8 MB.' }, { status: 400 });
      }
      fileName = file.name;
      const lower = file.name.toLowerCase();
      const buffer = Buffer.from(await file.arrayBuffer());

      if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
        fileType = 'pdf';
        geminiContents = {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: buffer.toString('base64'),
              },
            },
            { text: instructionPrompt },
          ],
        };
      } else if (
        lower.endsWith('.docx') ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        fileType = 'docx';
        const extracted = await mammoth.extractRawText({ buffer });
        const rawText = extracted.value?.trim();
        if (!rawText) {
          return NextResponse.json(
            { error: 'Could not extract readable text from this DOCX file.' },
            { status: 400 }
          );
        }
        geminiContents = `${instructionPrompt}\n\n<resume_document>\n${rawText}\n</resume_document>`;
      } else if (lower.endsWith('.txt') || file.type.startsWith('text/')) {
        fileType = 'txt';
        const rawText = buffer.toString('utf-8').trim();
        if (!rawText) {
          return NextResponse.json({ error: 'The uploaded text file is empty.' }, { status: 400 });
        }
        geminiContents = `${instructionPrompt}\n\n<resume_document>\n${rawText}\n</resume_document>`;
      } else {
        return NextResponse.json(
          { error: 'Unsupported file format. Please upload a PDF, DOCX, or TXT resume.' },
          { status: 400 }
        );
      }
    } else if (typeof pastedText === 'string' && pastedText.trim().length > 30) {
      geminiContents = `${instructionPrompt}\n\n<resume_document>\n${pastedText.trim()}\n</resume_document>`;
    } else {
      return NextResponse.json(
        { error: 'Please upload a PDF/DOCX resume or paste your resume text.' },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: geminiContents,
      config: {
        systemInstruction:
          'You are an expert technical career advisor and ATS resume parser. Extract structured details strictly from the provided document and provide concrete improvement feedback.',
        responseMimeType: 'application/json',
        responseSchema: RESUME_SCHEMA,
      },
    });

    const parsed = JSON.parse(response.text ?? '{}') as Omit<
      ResumeAnalysis,
      'id' | 'userId' | 'fileName' | 'fileType' | 'uploadedAt'
    >;

    const record: ResumeAnalysis = {
      id: `resume-${crypto.randomUUID().slice(0, 8)}`,
      userId: user?.id ?? 'guest',
      fileName,
      fileType,
      uploadedAt: new Date().toISOString(),
      candidateName: parsed.candidateName || user?.name || 'Candidate',
      email: parsed.email || user?.email || '',
      education: parsed.education ?? [],
      technicalSkills: parsed.technicalSkills ?? [],
      programmingLanguages: parsed.programmingLanguages ?? [],
      projects: parsed.projects ?? [],
      certifications: parsed.certifications ?? [],
      experience: parsed.experience ?? [],
      achievements: parsed.achievements ?? [],
      strengths: parsed.strengths ?? [],
      missingSkills: parsed.missingSkills ?? [],
      improvementSuggestions: parsed.improvementSuggestions ?? [],
      atsRecommendations: parsed.atsRecommendations ?? [],
      suitableJobRoles: parsed.suitableJobRoles ?? [],
      summary: parsed.summary || '',
    };

    if (user) {
      const db = readDb();
      db.resumes = [record, ...db.resumes.filter((r) => r.userId !== user.id)];
      const userIdx = db.users.findIndex((u) => u.id === user.id);
      if (userIdx !== -1) {
        const combinedSkills = Array.from(
          new Set([
            ...db.users[userIdx].skills,
            ...record.technicalSkills,
            ...record.programmingLanguages,
          ])
        );
        db.users[userIdx].skills = combinedSkills;
        if (record.education[0] && !db.users[userIdx].education) {
          db.users[userIdx].education = record.education[0];
        }
        db.users[userIdx].updatedAt = new Date().toISOString();
      }
      writeDb(db);
    }

    return NextResponse.json({ analysis: record });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Resume analysis failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in to save extracted profile edits.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ResumeAnalysis>;
    const db = readDb();
    const index = db.resumes.findIndex((r) => r.userId === user.id);

    const updated: ResumeAnalysis = {
      ...(index !== -1
        ? db.resumes[index]
        : {
            id: `resume-${crypto.randomUUID().slice(0, 8)}`,
            userId: user.id,
            fileName: 'Edited_Profile_Resume',
            fileType: 'txt',
            uploadedAt: new Date().toISOString(),
            strengths: [],
            missingSkills: [],
            improvementSuggestions: [],
            atsRecommendations: [],
            suitableJobRoles: [],
            summary: '',
          }),
      candidateName: body.candidateName ?? user.name,
      email: body.email ?? user.email,
      education: body.education ?? [],
      technicalSkills: body.technicalSkills ?? [],
      programmingLanguages: body.programmingLanguages ?? [],
      projects: body.projects ?? [],
      certifications: body.certifications ?? [],
      experience: body.experience ?? [],
      achievements: body.achievements ?? [],
      summary: body.summary ?? '',
      uploadedAt: new Date().toISOString(),
    };

    if (index !== -1) {
      db.resumes[index] = updated;
    } else {
      db.resumes.unshift(updated);
    }

    const userIdx = db.users.findIndex((u) => u.id === user.id);
    if (userIdx !== -1) {
      db.users[userIdx].name = updated.candidateName || db.users[userIdx].name;
      db.users[userIdx].skills = Array.from(
        new Set([...updated.technicalSkills, ...updated.programmingLanguages])
      );
      db.users[userIdx].education = updated.education.join('; ');
      db.users[userIdx].updatedAt = new Date().toISOString();
    }

    writeDb(db);
    return NextResponse.json({ analysis: updated });
  } catch {
    return NextResponse.json({ error: 'Unable to save resume edits.' }, { status: 400 });
  }
}
