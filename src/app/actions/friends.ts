'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { normalizeEmail, requireUser, validateEmail } from '@/lib/auth';
import { removeFriend, respondFriendRequest, sendFriendRequest } from '@/lib/data';

type FormState = { error: string; success?: string };

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

export async function sendFriendRequestAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const email = normalizeEmail(field(formData, 'email'));
  if (!validateEmail(email)) return { error: 'กรุณากรอกอีเมลที่ถูกต้อง' };
  try {
    await sendFriendRequest(user.id, email);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/friends');
  revalidatePath('/dashboard');
  redirect('/friends?sent=1');
}

export async function respondFriendRequestAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const requestId = field(formData, 'requestId');
  const decision = field(formData, 'decision');
  if (!/^[0-9a-f-]{36}$/i.test(requestId) || (decision !== 'accept' && decision !== 'decline')) {
    return { error: 'ข้อมูลคำขอไม่ถูกต้อง' };
  }
  try {
    await respondFriendRequest(user.id, requestId, decision);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/friends');
  revalidatePath('/dashboard');
  redirect('/friends?updated=1');
}

export async function removeFriendAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const friendId = field(formData, 'friendId');
  if (!/^[0-9a-f-]{36}$/i.test(friendId)) {
    return { error: 'ข้อมูลเพื่อนไม่ถูกต้อง' };
  }
  try {
    await removeFriend(user.id, friendId);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/friends');
  revalidatePath('/dashboard');
  redirect('/friends?removed=1');
}
