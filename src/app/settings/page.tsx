import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronLeftIcon, ShieldCheckIcon, UserIcon } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { getInitial } from '@/components/brand-mark'
import { formatDate, isLoanWaitingForUser } from '@/components/format'
import { ChangePasswordForm, ProfileSettingsForm } from '@/components/settings-forms'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { requireUser } from '@/lib/auth'
import { listFriendRequests, listLoans } from '@/lib/data'

export const metadata: Metadata = { title: 'ตั้งค่าบัญชี' }

export default async function SettingsPage() {
  const user = await requireUser()
  const [requests, loans] = await Promise.all([
    listFriendRequests(user.id),
    listLoans(user.id),
  ])

  const actionLoansCount = loans.filter((loan) => isLoanWaitingForUser(loan, user.id)).length
  const incomingFriendsCount = requests.filter(
    (request) => request.status === 'pending' && request.recipientId === user.id,
  ).length

  return (
    <AppShell
      user={user}
      title="ตั้งค่าบัญชี"
      subtitle="จัดการชื่อที่แสดงให้เพื่อนเห็นและความปลอดภัยของรหัสผ่าน"
      badges={{ loans: actionLoansCount, friends: incomingFriendsCount }}
      action={
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">
            <ChevronLeftIcon data-icon="inline-start" />
            กลับภาพรวม
          </Link>
        </Button>
      }
    >
      <div className="flex max-w-2xl flex-col gap-6">
        {/* Account Pass Strip */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl border border-primary/30 bg-linear-to-r from-card via-card to-primary/12 p-5 shadow-md">
          <BorderBeam
            duration={11}
            size={180}
            colorFrom="var(--primary)"
            colorTo="var(--info)"
          />
          <div className="flex min-w-0 items-center gap-3.5">
            <Avatar size="lg" className="border border-primary/35">
              <AvatarFallback className="bg-linear-to-br from-primary/25 to-info/25 text-lg font-bold text-foreground">
                {getInitial(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-bold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Badge variant="positive" className="border border-positive/30">
            <ShieldCheckIcon data-icon="inline-start" />
            บัญชีพร้อมใช้งาน
          </Badge>
        </div>

        <Tabs defaultValue="profile" className="gap-4">
          <TabsList>
            <TabsTrigger value="profile">
              <UserIcon data-icon="inline-start" />
              โปรไฟล์
            </TabsTrigger>
            <TabsTrigger value="security">
              <ShieldCheckIcon data-icon="inline-start" />
              รหัสผ่านและความปลอดภัย
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-border/75 bg-card/85 backdrop-blur-md">
              <CardHeader>
                <CardTitle>ข้อมูลบัญชี</CardTitle>
                <CardDescription>
                  แก้ไขชื่อที่แสดงในระบบ (อีเมลถูกล็อกไว้เพื่อความปลอดภัยของประวัติข้อตกลง)
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <ProfileSettingsForm initialName={user.name} email={user.email} />
                {user.createdAt && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>วันที่สมัครสมาชิก</span>
                      <span className="font-medium text-foreground">
                        {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card className="border-border/75 bg-card/85 backdrop-blur-md">
              <CardHeader>
                <CardTitle>เปลี่ยนรหัสผ่าน</CardTitle>
                <CardDescription>
                  ตั้งรหัสผ่านที่คาดเดายากอย่างน้อย 12 ตัวอักษรและไม่ซ้ำกับเว็บไซต์อื่น
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChangePasswordForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
