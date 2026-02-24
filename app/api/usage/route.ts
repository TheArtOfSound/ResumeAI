import { NextResponse } from 'next/server';
import { getSessionId } from '@/lib/session';
import { getUser } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export async function GET() {
  try {
    const sessionId = await getSessionId();
    const user = getUser(sessionId);
    const settings = getSettings();

    return NextResponse.json({
      generationsToday: user.generationsToday,
      generationsLimit: settings.freeGenerations,
      isPro: user.isPro,
    });
  } catch (error) {
    console.error('Error getting usage:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
