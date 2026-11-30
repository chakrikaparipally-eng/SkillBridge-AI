import { Type } from '@google/genai';
import { NextResponse } from 'next/server';
import { GEMINI_MODEL, getGeminiClient } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      candidateSkills: string[];
      jobTitle: string;
      company: string;
      requiredSkills: string[];
      matchingSkills: string[];
      missingSkills: string[];
      matchPercentage: number;
      jobDescription: string;
    };

    const ai = getGeminiClient();
    const prompt = `Provide a concise, grounded career match evaluation for a candidate applying to "${body.jobTitle}" at "${body.company}".
Transparent Skill Calculation:
- Match Score: ${body.matchPercentage}%
- Candidate Skills: ${body.candidateSkills.join(', ') || 'None listed'}
- Required Skills: ${body.requiredSkills.join(', ')}
- Matched Skills: ${body.matchingSkills.join(', ') || 'None'}
- Missing Skills: ${body.missingSkills.join(', ') || 'None'}
- Job Description: ${body.jobDescription}

Provide:
1. reasons: 2-3 specific reasons explaining the candidate's fit based ONLY on the matched skills above.
2. suggestedImprovements: 2-3 concrete steps or mini-projects to close the missing skills.
3. interviewFocus: 2 likely technical interview topics for this role.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: 'You are an objective technical career coach. Reference only the candidate and job data provided.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
            interviewFocus: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['reasons', 'suggestedImprovements', 'interviewFocus'],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? '{}');
    return NextResponse.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to generate contextual match analysis.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
