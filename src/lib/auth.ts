import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiRequest, ApiError, getSessionToken } from './api';

const SESSION_COOKIE = 'bm_session';
const MAX_SESSION_SECONDS = 7 * 24 * 60 * 60;

export type PublicUser = { id: string; name: string; email: string; createdAt?: string };

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function setSessionCookie(token: string, expiresAt: string): Promise<void> {
  const remainingSeconds = Math.floor((Date.parse(expiresAt) - Date.now()) / 1000);
  if (!/^[A-Za-z0-9._~-]{20,256}$/.test(token) || !Number.isFinite(remainingSeconds) || remainingSeconds <= 0) {
    throw new ApiError(502, 'BAD_SESSION', 'เซิร์ฟเวอร์ API ส่งข้อมูล session ที่ไม่ถูกต้อง');
  }
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.min(remainingSeconds, MAX_SESSION_SECONDS),
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const token = await getSessionToken();
  if (!token) return null;
  try {
    const { user } = await apiRequest<{ user: PublicUser }>('/api/auth/me', { token });
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function endSession(): Promise<void> {
  const token = await getSessionToken();
  if (token) {
    try {
      await apiRequest<{ ok: true }>('/api/auth/logout', { method: 'POST', token });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error;
    }
  }
  (await cookies()).delete(SESSION_COOKIE);
}
