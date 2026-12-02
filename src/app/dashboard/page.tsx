import type { Metadata } from 'next'
import Link from 'next/link'
import {
  AlertCircleIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ClockIcon,
  FileTextIcon,
  LayersIcon,
  PlusIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { DashboardChart } from '@/components/dashboard-chart'
import {
  formatMoney,
  getBangkokDateString,
  isLoanWaitingForUser,
} from '@/components/format'
import { LoanList } from '@/components/loan-list'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { NumberTicker } from '@/components/ui/number-ticker'
import { requireUser } from '@/lib/auth'
import { listFriendRequests, listFriends, listLoans } from '@/lib/data'

export const metadata: Metadata = { title: 'ภาพรวมบัญชี' }

export default async function DashboardPage() {
  const user = await requireUser()
  const [friends, requests, loans] = await Promise.all([
    listFriends(user.id),
    listFriendRequests(user.id),
    listLoans(user.id),
  ])

  const todayBangkok = getBangkokDateString()
  const openLoans = loans.filter(
    (loan) => !['repaid', 'declined', 'cancelled'].includes(loan.status),
  )
  const activeLoans = loans.filter((loan) =>
    ['active', 'repayment_reported'].includes(loan.status),
  )
  const pendingApprovalLoans = loans.filter((loan) =>
    ['proposed', 'accepted', 'transfer_reported'].includes(loan.status),
  )
  const repaidLoans = loans.filter((loan) => loan.status === 'repaid')
  const actionLoans = loans.filter((loan) => isLoanWaitingForUser(loan, user.id))
  const incomingRequests = requests.filter(
    (request) => request.status === 'pending' && request.recipientId === user.id,
  )
  const needsAction = actionLoans.length + incomingRequests.length

  const activeBorrowed = activeLoans
    .filter((loan) => loan.borrowerId === user.id)
    .reduce((sum, loan) => sum + loan.amountSatang, 0)
  const activeLent = activeLoans
    .filter((loan) => loan.lenderId === user.id)
    .reduce((sum, loan) => sum + loan.amountSatang, 0)
  const proposedSatang = pendingApprovalLoans.reduce((sum, loan) => sum + loan.amountSatang, 0)
  const repaidSatang = repaidLoans.reduce((sum, loan) => sum + loan.amountSatang, 0)

  const netSatang = activeLent - activeBorrowed
  const absNetSatang = Math.abs(netSatang)
  const netSign = netSatang > 0 ? '+' : netSatang < 0 ? '-' : ''
  const netLabel =
    netSatang > 0
      ? 'ยอดสุทธิที่เพื่อนค้างคืนคุณ'
      : netSatang < 0
        ? 'ยอดสุทธิที่คุณต้องคืนเพื่อน'
        : 'ยอดสุทธิสมดุลเป็นศูนย์'

  const firstActionLoan = actionLoans[0]

  return (
    <AppShell
      user={user}
      title="ภาพรวมบัญชี"
      subtitle="ตรวจสอบยอดสุทธิ รายการที่รอคุณกดยืนยัน และประวัติทั้งหมดร่วมกับเพื่อน"
      badges={{
        loans: actionLoans.length,
        friends: incomingRequests.length,
      }}
      action={
        <>
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/friends">
              <UsersIcon data-icon="inline-start" />
              เพื่อน ({friends.length})
            </Link>
          </Button>
          <Button variant="glow" size="sm" asChild>
            <Link href="/loans/new">
              <PlusIcon data-icon="inline-start" />
              สร้างรายการ
            </Link>
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        {needsAction > 0 && (
          <Alert className="border-caution/45 bg-caution-soft/60">
            <AlertCircleIcon className="text-caution" />
            <AlertTitle className="text-base font-semibold">
              มี {needsAction} รายการรอการยืนยันจากคุณ
            </AlertTitle>
            <AlertDescription className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span>
                {actionLoans.length > 0 && `รายการยืม/ให้ยืม ${actionLoans.length} รายการ`}
                {actionLoans.length > 0 && incomingRequests.length > 0 && ' และ '}
                {incomingRequests.length > 0 && `คำขอเป็นเพื่อน ${incomingRequests.length} คำขอ`}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {incomingRequests.length > 0 && (
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/friends">ดูคำขอเพื่อน</Link>
                  </Button>
                )}
                {firstActionLoan && (
                  <Button size="sm" variant="glow" asChild>
                    <Link href={`/loans/${firstActionLoan.id}`}>เปิดรายการล่าสุด</Link>
                  </Button>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Neo-Bank Hero Bento */}
        <section aria-label="สรุปพอร์ตและทางลัดทำรายการ" className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Bright Metallic Wallet Card + 4 Quick Banking Actions */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/12 p-6 shadow-md">
              <BorderBeam
                duration={8}
                size={210}
                colorFrom="var(--primary)"
                colorTo="var(--info)"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <WalletIcon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    สรุปวงเงิน B Money
                  </span>
                </div>
                <Badge variant="outline" className="border-primary/35 bg-primary/10 text-primary">
                  ไม่มีดอกเบี้ย 0%
                </Badge>
              </div>

              <div className="mt-6 flex flex-col gap-1">
                <span className="text-sm font-medium text-muted-foreground">{netLabel}</span>
                <div
                  className={`font-heading text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                    netSatang > 0
                      ? 'text-positive'
                      : netSatang < 0
                        ? 'text-info'
                        : 'text-foreground'
                  }`}
                >
                  {netSign}฿
                  {absNetSatang === 0 ? (
                    <span>0.00</span>
                  ) : (
                    <NumberTicker value={absNetSatang / 100} decimalPlaces={2} />
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border bg-background/80 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <ArrowDownLeftIcon className="size-4 text-info" aria-hidden="true" />
                    <span>กำลังยืมอยู่</span>
                  </div>
                  <div className="mt-1 font-heading text-lg font-bold tabular-nums text-info">
                    {formatMoney(activeBorrowed)}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-background/80 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <ArrowUpRightIcon className="size-4 text-positive" aria-hidden="true" />
                    <span>ให้เพื่อนยืมอยู่</span>
                  </div>
                  <div className="mt-1 font-heading text-lg font-bold tabular-nums text-positive">
                    {formatMoney(activeLent)}
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Banking / Top-Up Quick Action Tiles */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/loans/new?kind=borrow"
                className="group flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-info/50 hover:bg-info-soft/35 sm:gap-3 sm:p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-info/30 bg-info-soft text-info sm:size-11">
                  <ArrowDownLeftIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                    ขอยืมเงิน
                  </span>
                  <span className="truncate text-xs text-muted-foreground">ส่งคำขอยืม</span>
                </span>
              </Link>

              <Link
                href="/loans/new?kind=lend"
                className="group flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-positive/50 hover:bg-positive-soft/35 sm:gap-3 sm:p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-positive/30 bg-positive-soft text-positive sm:size-11">
                  <ArrowUpRightIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                    ให้เพื่อนยืม
                  </span>
                  <span className="truncate text-xs text-muted-foreground">ส่งข้อเสนอ</span>
                </span>
              </Link>

              <Link
                href="/friends"
                className="group flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-review/50 hover:bg-review-soft/35 sm:gap-3 sm:p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-review/30 bg-review-soft text-review sm:size-11">
                  <UsersIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                    รายชื่อเพื่อน
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {incomingRequests.length > 0
                      ? `รอรับ ${incomingRequests.length} คำขอ`
                      : `เพื่อน ${friends.length} คน`}
                  </span>
                </span>
              </Link>

              <Link
                href="/settings"
                className="group flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-primary/45 hover:bg-muted/60 sm:gap-3 sm:p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground sm:size-11">
                  <SettingsIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground sm:text-base">
                    ตั้งค่าบัญชี
                  </span>
                  <span className="truncate text-xs text-muted-foreground">ชื่อและรหัส</span>
                </span>
              </Link>
            </div>
          </div>

          {/* Right Column: Chart + 2 Status Tiles */}
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
            <DashboardChart
              activeLentSatang={activeLent}
              activeBorrowedSatang={activeBorrowed}
              proposedSatang={proposedSatang}
              repaidSatang={repaidSatang}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="border-border bg-card shadow-xs">
                <CardContent className="flex items-center justify-between gap-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground">
                      รอคุณกดยืนยัน
                    </span>
                    <strong
                      className={`font-heading text-2xl font-bold tracking-tight tabular-nums ${
                        needsAction > 0 ? 'text-caution' : 'text-foreground'
                      }`}
                    >
                      {needsAction} รายการ
                    </strong>
                    <span className="text-xs text-muted-foreground">
                      คำขอเพื่อน {incomingRequests.length} • ข้อตกลง {actionLoans.length}
                    </span>
                  </div>
                  <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-2xl border ${
                      needsAction > 0
                        ? 'border-caution/35 bg-caution-soft text-caution'
                        : 'border-border bg-muted/60 text-muted-foreground'
                    }`}
                  >
                    <ClockIcon className="size-5" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>

              <Card className="border-border bg-card shadow-xs">
                <CardContent className="flex items-center justify-between gap-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-muted-foreground">
                      รายการที่กำลังเปิดอยู่
                    </span>
                    <strong className="font-heading text-2xl font-bold tracking-tight tabular-nums text-foreground">
                      {openLoans.length} รายการ
                    </strong>
                    <span className="text-xs text-muted-foreground">
                      ทั้งหมดในสมุดบันทึก {loans.length} รายการ
                    </span>
                  </div>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/12 text-primary">
                    <LayersIcon className="size-5" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Full Ledger Table / Cards */}
        <Card className="border-border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-xl">สมุดรายการทั้งหมด</CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              กดเลือกที่รายการเพื่อดูรายละเอียด ไทม์ไลน์ และปุ่มกดยืนยันสถานะ
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loans.length ? (
              <LoanList loans={loans} userId={user.id} todayBangkok={todayBangkok} />
            ) : (
              <Empty className="border border-dashed">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileTextIcon />
                  </EmptyMedia>
                  <EmptyTitle>ยังไม่มีรายการข้อตกลง</EmptyTitle>
                  <EmptyDescription className="text-sm">
                    {friends.length
                      ? 'คุณมีเพื่อนพร้อมแล้ว กดสร้างคำขอยืมหรือเสนอให้เพื่อนยืมได้เลย'
                      : 'เพิ่มเพื่อนด้วยอีเมลก่อน แล้วจึงสร้างรายการแรกของคุณ'}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="glow" size="lg" asChild>
                    <Link href={friends.length ? '/loans/new' : '/friends'}>
                      {friends.length ? 'สร้างรายการแรก' : 'ไปหน้าเพื่อน'}
                    </Link>
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
