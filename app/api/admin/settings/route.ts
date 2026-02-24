import { NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/settings';

const ADMIN_PASSWORD = 'Awdrjki100010101110e!';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    if (body.password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (body.action === 'get') {
      return NextResponse.json(getSettings());
    } else if (body.action === 'update') {
      const updated = updateSettings(body.settings);
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Admin API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
