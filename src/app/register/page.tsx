import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'สมัครสมาชิก' }

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect('/dashboard')
  return <AuthShell title="สร้างบัญชีของคุณ" subtitle="เริ่มบันทึกข้อตกลงกับเพื่อนอย่างชัดเจน"><AuthForm mode="register" /></AuthShell>
}
