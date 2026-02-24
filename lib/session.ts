import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export async function getSessionId() {
  const cookieStore = await cookies();
  let sessionId = cookieStore.get('userId')?.value;

  if (!sessionId) {
    sessionId = uuidv4();
    cookieStore.set('userId', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  }

  return sessionId;
}
