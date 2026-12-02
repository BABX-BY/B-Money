import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'เข้าสู่ระบบ' }

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/dashboard')
  return <AuthShell title="ยินดีต้อนรับกลับ" subtitle="เข้าสู่ระบบเพื่อจัดการรายการของคุณ"><AuthForm mode="login" /></AuthShell>
}
