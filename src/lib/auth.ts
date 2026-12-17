import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from './db';
import { COOKIE_NAME, createSessionToken, readSessionToken, SESSION_MAX_AGE } from './session';

export type Role = 'PATIENT' | 'STUDENT' | 'ADMIN';

export function homeFor(role: string): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'STUDENT') return '/student';
  return '/patient';
}

export async function startSession(userId: string, role: string) {
  const token = createSessionToken({ uid: userId, role, iat: Date.now() });
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === 'production'
  });
}

export function endSession() {
  cookies().delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  const payload = readSessionToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.uid },
    include: {
      patientProfile: true,
      studentProfile: { include: { section: true } }
    }
  });
  if (!user || !user.isActive) return null;
  return user;
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== role) redirect(homeFor(user.role));
  return user;
}
