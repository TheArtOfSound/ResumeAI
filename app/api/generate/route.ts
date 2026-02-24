import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { getSessionId } from '@/lib/session';
import { getUser, updateUser } from '@/lib/db';
import { getSettings } from '@/lib/settings';

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const sessionId = await getSessionId();
    const user = getUser(sessionId);
    const settings = getSettings();

    const LIMIT = settings.freeGenerations;

    if (!user.isPro && user.generationsToday >= LIMIT) {
      return NextResponse.json(
        { error: 'Daily limit reached', upgradeRequired: true },
        { status: 429 }
      );
    }

    const { name, jobTitle, experience, skills, targetJob } = await req.json();

    if (!name || !jobTitle || !experience || !skills || !targetJob) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const prompt = `
      You are an expert career coach and ATS resume writer.
      Based on the following user details:
      Name: ${name}
      Current Job Title: ${jobTitle}
      Years of Experience: ${experience}
      Key Skills: ${skills}
      Target Job: ${targetJob}
      
      Please generate two things:
      1. A highly polished, ATS-optimized Resume Summary (about 3-4 sentences) highlighting their value proposition for the target job.
      2. A tailored, professional Cover Letter for the target job.
      
      Return the response in JSON format exactly like this:
      {
        "resume": "The resume summary text here...",
        "coverLetter": "The cover letter text here..."
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonStr = response.text?.trim() || '{}';
    const parsed = JSON.parse(jsonStr);

    if (!user.isPro) {
      updateUser(sessionId, { generationsToday: user.generationsToday + 1 });
    }

    const updatedUser = getUser(sessionId);

    return NextResponse.json({
      resumeSummary: parsed.resume,
      coverLetter: parsed.coverLetter,
      generationsUsed: updatedUser.generationsToday,
      generationsLimit: LIMIT,
      isPro: updatedUser.isPro,
    });
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
