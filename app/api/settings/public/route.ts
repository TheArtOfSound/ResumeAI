import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/settings';

export async function GET() {
  try {
    const settings = getSettings();
    return NextResponse.json({
      proPrice: settings.proPrice,
      freeGenerations: settings.freeGenerations,
    });
  } catch (error) {
    console.error('Error fetching public settings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
