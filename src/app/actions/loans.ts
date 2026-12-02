'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { createLoan, transitionLoan } from '@/lib/data';

type FormState = { error: string };

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

function parseSatang(value: string): number | null {
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(value)) return null;
  const [baht, decimal = ''] = value.split('.');
  const satang = Number(baht) * 100 + Number(decimal.padEnd(2, '0'));
  return Number.isSafeInteger(satang) && satang > 0 && satang <= 100_000_000 ? satang : null;
}

function validDueDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return false;
  const bangkokToday = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return value > bangkokToday;
}

export async function createLoanAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const counterpartyId = field(formData, 'counterpartyId');
  const kind = field(formData, 'kind');
  const rawAmount = field(formData, 'amount').trim();
  const amountSatang = parseSatang(rawAmount);
  const dueDate = field(formData, 'dueDate');
  const purpose = field(formData, 'purpose').trim();

  if (!/^[0-9a-f-]{36}$/i.test(counterpartyId) || (kind !== 'borrow' && kind !== 'lend')) {
    return { error: 'กรุณาเลือกเพื่อนและประเภทรายการ' };
  }
  if (amountSatang === null) return { error: 'จำนวนเงินต้องมากกว่า 0 และไม่เกิน 1,000,000 บาท' };
  if (!validDueDate(dueDate)) return { error: 'วันครบกำหนดต้องเป็นวันหลังจากวันนี้' };
  if (purpose.length < 5 || purpose.length > 500) return { error: 'กรุณาระบุเหตุผล 5–500 ตัวอักษร' };

  let loanId: string;
  try {
    loanId = await createLoan(user.id, counterpartyId, kind, rawAmount, dueDate, purpose);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/dashboard');
  redirect(`/loans/${loanId}`);
}

export async function transitionLoanAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const loanId = field(formData, 'loanId');
  const intent = field(formData, 'intent');
  const allowed = [
    'accept', 'decline', 'cancel', 'mark_sent', 'confirm_received', 'mark_repaid', 'confirm_repaid',
  ] as const;

  if (!/^[0-9a-f-]{36}$/i.test(loanId) || !allowed.includes(intent as typeof allowed[number])) {
    return { error: 'ข้อมูลรายการไม่ถูกต้อง' };
  }
  try {
    await transitionLoan(user.id, loanId, intent as typeof allowed[number]);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath('/dashboard');
  revalidatePath(`/loans/${loanId}`);
  redirect(`/loans/${loanId}`);
}
