'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError, apiRequest } from '@/lib/api';
import {
  endSession,
  normalizeEmail,
  requireUser,
  setSessionCookie,
  validateEmail,
  type PublicUser,
} from '@/lib/auth';

type FormState = { error: string; success?: string };

type AuthSessionResponse = {
  user: PublicUser;
  session: { token: string; expiresAt: string };
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

export async function registerAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const name = field(formData, 'name').trim();
  const email = normalizeEmail(field(formData, 'email'));
  const password = field(formData, 'password');
  const confirmPassword = field(formData, 'confirmPassword');

  if (name.length < 2 || name.length > 80) return { error: 'กรุณากรอกชื่อ 2–80 ตัวอักษร' };
  if (!validateEmail(email)) return { error: 'กรุณากรอกอีเมลที่ถูกต้อง' };
  if (password.length < 12 || password.length > 128) {
    return { error: 'รหัสผ่านต้องมี 12–128 ตัวอักษร' };
  }
  if (password !== confirmPassword) return { error: 'ยืนยันรหัสผ่านไม่ตรงกัน' };

  try {
    const { session } = await apiRequest<AuthSessionResponse>('/api/auth/register', {
      method: 'POST',
      auth: false,
      body: { name, email, password, confirmPassword },
    });
    await setSessionCookie(session.token, session.expiresAt);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  redirect('/dashboard');
}

export async function loginAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = normalizeEmail(field(formData, 'email'));
  const password = field(formData, 'password');
  const genericError = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';

  if (!validateEmail(email) || !password || password.length > 128) {
    return { error: genericError };
  }

  try {
    const { session } = await apiRequest<AuthSessionResponse>('/api/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    await setSessionCookie(session.token, session.expiresAt);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  redirect('/dashboard');
}

export async function updateProfileAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const name = field(formData, 'name').trim();
  if (name.length < 2 || name.length > 80) {
    return { error: 'กรุณากรอกชื่อ 2–80 ตัวอักษร' };
  }

  try {
    await apiRequest<{ user: PublicUser }>('/api/auth/profile', {
      method: 'PATCH',
      body: { name },
    });
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/settings');
  revalidatePath('/dashboard');
  revalidatePath('/friends');
  return { error: '', success: 'บันทึกชื่อที่แสดงเรียบร้อยแล้ว' };
}

export async function changePasswordAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const currentPassword = field(formData, 'currentPassword');
  const newPassword = field(formData, 'newPassword');
  const confirmPassword = field(formData, 'confirmPassword');
  const revokeOtherSessions = field(formData, 'revokeOtherSessions') === 'on';

  if (!currentPassword) return { error: 'กรุณากรอกรหัสผ่านปัจจุบัน' };
  if (newPassword.length < 12 || newPassword.length > 128) {
    return { error: 'รหัสผ่านใหม่ต้องมี 12–128 ตัวอักษร' };
  }
  if (newPassword !== confirmPassword) {
    return { error: 'ยืนยันรหัสผ่านใหม่ไม่ตรงกัน' };
  }

  try {
    await apiRequest<{ ok: true }>('/api/auth/password', {
      method: 'POST',
      body: {
        currentPassword,
        newPassword,
        confirmPassword,
        revokeOtherSessions,
      },
    });
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  return { error: '', success: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
}

export async function logoutAction(_formData: FormData): Promise<void> {
  await endSession();
  redirect('/login');
}
