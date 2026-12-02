import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowDownLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronLeftIcon,
  ClockIcon,
  InfoIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { cn } from 'cn'
import { AppShell } from '@/components/app-shell'
import { getInitial } from '@/components/brand-mark'
import {
  LOAN_STEPS,
  eventLabels,
  formatDate,
  formatDateTime,
  formatMoney,
  getBangkokDateString,
  getDueCountdown,
  isLoanWaitingForUser,
  loanStepIndex,
  statusFor,
} from '@/components/format'
import { CopySummaryButton, LoanTransitionForm } from '@/components/loan-forms'
import { StatusBadge } from '@/components/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'
import { Separator } from '@/components/ui/separator'
import { requireUser } from '@/lib/auth'
import { getLoan, listFriendRequests, listLoans } from '@/lib/data'

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireUser()
  const { id } = await params
  const [loan, requests, allLoans] = await Promise.all([
    getLoan(user.id, id),
    listFriendRequests(user.id),
    listLoans(user.id),
  ])
  if (!loan) notFound()

  const actionLoansCount = allLoans.filter((item) => isLoanWaitingForUser(item, user.id)).length
  const incomingFriendsCount = requests.filter(
    (request) => request.status === 'pending' && request.recipientId === user.id,
  ).length

  const borrowing = loan.borrowerId === user.id
  const status = statusFor(loan.status)
  const pendingOnMe = loan.initiatedById !== user.id
  const isBorrower = loan.borrowerId === user.id
  const isLender = loan.lenderId === user.id
  const yourTurn = isLoanWaitingForUser(loan, user.id)
  const isClosed = ['declined', 'cancelled', 'repaid'].includes(loan.status)
  const isTerminalRejected = ['declined', 'cancelled'].includes(loan.status)
  const currentStep = loanStepIndex(loan.status)
  const todayBangkok = getBangkokDateString()
  const dueHint = !isClosed ? getDueCountdown(loan.dueDate, todayBangkok) : null

  const summaryText = [
    `B Money - สรุปข้อตกลง`,
    `ผู้ให้ยืม: ${loan.lenderName}`,
    `ผู้ยืม: ${loan.borrowerName}`,
    `จำนวนเงิน: ${formatMoney(loan.amountSatang)} (ดอกเบี้ย ฿0.00)`,
    `กำหนดคืน: ${formatDate(loan.dueDate)}`,
    `สถานะล่าสุด: ${status.label}`,
    `รายละเอียด: ${loan.purpose}`,
  ].join('\n')

  return (
    <AppShell
      user={user}
      title={borrowing ? `ขอยืมจาก ${loan.lenderName}` : `ให้ ${loan.borrowerName} ยืม`}
      subtitle={`สร้างรายการเมื่อ ${formatDate(loan.createdAt)}`}
      badges={{ loans: actionLoansCount, friends: incomingFriendsCount }}
      action={
        <>
          <CopySummaryButton summaryText={summaryText} />
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ChevronLeftIcon data-icon="inline-start" />
              กลับหน้าหลัก
            </Link>
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {isTerminalRejected ? (
            <Alert className="border-border bg-card shadow-xs">
              <InfoIcon />
              <AlertTitle>{status.label}</AlertTitle>
              <AlertDescription className="text-sm">{status.note}</AlertDescription>
            </Alert>
          ) : (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="pt-5">
                <ol
                  aria-label="ความคืบหน้าข้อตกลง"
                  className="grid grid-cols-3 gap-3 sm:grid-cols-6"
                >
                  {LOAN_STEPS.map((step, index) => {
                    const isDone = loan.status === 'repaid' ? true : index < currentStep
                    const isCurrent =
                      loan.status === 'repaid'
                        ? index === LOAN_STEPS.length - 1
                        : index === currentStep

                    return (
                      <li key={step.key} className="flex flex-col items-center gap-2 text-center">
                        <span
                          className={cn(
                            'flex size-9 items-center justify-center rounded-full border text-sm font-bold tabular-nums transition-colors',
                            isDone && 'border-positive/40 bg-positive-soft text-positive',
                            isCurrent &&
                              loan.status !== 'repaid' &&
                              'border-caution bg-caution-soft text-caution shadow-sm',
                            !isDone &&
                              !isCurrent &&
                              'border-border bg-muted/60 text-muted-foreground',
                          )}
                        >
                          {isDone ? <CheckIcon className="size-4" aria-hidden="true" /> : index + 1}
                        </span>
                        <span
                          className={cn(
                            'text-xs sm:text-sm',
                            isCurrent || isDone
                              ? 'font-semibold text-foreground'
                              : 'text-muted-foreground',
                          )}
                        >
                          {step.label}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </CardContent>
            </Card>
          )}

          {/* Hero Agreement Pass */}
          <Card className="relative overflow-hidden border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/10 shadow-lg">
            <BorderBeam
              duration={7}
              size={220}
              colorFrom={yourTurn ? 'var(--caution)' : 'var(--primary)'}
              colorTo="var(--info)"
            />
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {borrowing ? (
                    <>
                      <ArrowDownLeftIcon className="size-4 text-info" aria-hidden="true" />
                      <span className="text-info">รายการขอยืมเงิน</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpRightIcon className="size-4 text-positive" aria-hidden="true" />
                      <span className="text-positive">รายการให้เพื่อนยืม</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {yourTurn && <Badge variant="caution">รอคุณยืนยัน</Badge>}
                  <StatusBadge status={loan.status} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div>
                <p className="font-heading text-4xl font-bold tracking-tight tabular-nums text-foreground">
                  ฿
                  {loan.amountSatang === 0 ? (
                    <span>0.00</span>
                  ) : (
                    <NumberTicker value={loan.amountSatang / 100} decimalPlaces={2} />
                  )}
                </p>
                <p className="mt-1.5 text-base text-muted-foreground">{status.note}</p>
              </div>

              <div className="grid items-center gap-3 rounded-2xl border border-border bg-background/80 p-4 backdrop-blur-sm sm:grid-cols-[1fr_auto_1fr]">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="border border-positive/35">
                    <AvatarFallback className="bg-positive-soft font-semibold text-positive">
                      {getInitial(loan.lenderName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>ผู้ให้ยืม</span>
                      {isLender && <Badge variant="secondary">คุณ</Badge>}
                    </div>
                    <p className="truncate text-base font-semibold text-foreground">
                      {loan.lenderName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{loan.lenderEmail}</p>
                  </div>
                </div>

                <ArrowRightIcon
                  className="mx-auto size-5 rotate-90 text-primary sm:rotate-0"
                  aria-hidden="true"
                />

                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="border border-info/35">
                    <AvatarFallback className="bg-info-soft font-semibold text-info">
                      {getInitial(loan.borrowerName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>ผู้ยืม</span>
                      {isBorrower && <Badge variant="secondary">คุณ</Badge>}
                    </div>
                    <p className="truncate text-base font-semibold text-foreground">
                      {loan.borrowerName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{loan.borrowerEmail}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">กำหนดคืนเงิน</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-base font-semibold text-foreground">
                      {formatDate(loan.dueDate)}
                    </strong>
                    {dueHint && (
                      <Badge
                        variant={
                          dueHint.tone === 'overdue'
                            ? 'destructive'
                            : dueHint.tone === 'soon'
                              ? 'caution'
                              : 'outline'
                        }
                      >
                        {dueHint.label}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">ดอกเบี้ยและค่าธรรมเนียม</span>
                  <strong className="text-base font-semibold text-positive">ไม่มี (฿0.00)</strong>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">อัปเดตล่าสุด</span>
                  <strong className="text-base font-semibold text-foreground">
                    {formatDate(loan.updatedAt)}
                  </strong>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">รายละเอียดข้อตกลง</CardTitle>
              <CardDescription className="text-sm">ข้อมูลนี้บันทึกถาวรหลังส่งรายการแล้ว</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p className="rounded-xl border border-border bg-muted/35 p-4 text-base leading-relaxed whitespace-pre-wrap text-foreground">
                {loan.purpose}
              </p>
              <Alert className="border-primary/25 bg-primary/8">
                <ShieldCheckIcon className="text-primary" />
                <AlertDescription className="text-sm">
                  แอปนี้ใช้บันทึกข้อตกลงและสถานะเท่านั้น ไม่มีการโอนเงินจริง ตรวจสอบหลักฐานการโอนหรือยอดเงินเข้าบัญชีจริงก่อนกดยืนยันทุกครั้ง
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">ประวัติเหตุการณ์</CardTitle>
                  <CardDescription className="text-sm">ลำดับการยืนยันของทั้งสองฝ่าย</CardDescription>
                </div>
                <Badge variant="secondary" className="tabular-nums">
                  {loan.events.length} รายการ
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ol className="flex flex-col gap-4">
                {loan.events.map((event, idx) => (
                  <li key={event.id} className="relative flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="mt-1.5 size-3 rounded-full bg-primary" aria-hidden="true" />
                      {idx < loan.events.length - 1 && (
                        <span className="mt-1 h-full w-px bg-border" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5 pb-1">
                      <span className="text-base font-semibold text-foreground">
                        {eventLabels[event.type] ?? event.type}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {event.actorName}
                        {event.actorId === user.id ? ' (คุณ)' : ''} •{' '}
                        {formatDateTime(event.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        {/* Sticky Next Action Panel */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
          <Card
            className={cn(
              'bg-card shadow-md',
              yourTurn ? 'border-caution/50' : 'border-border',
            )}
          >
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">ขั้นตอนถัดไป</CardTitle>
                {yourTurn && <Badge variant="caution">รอคุณยืนยัน</Badge>}
              </div>
              <CardDescription className="text-sm">{status.note || 'รายการนี้เสร็จสิ้นแล้ว'}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {loan.status === 'proposed' && pendingOnMe && (
                <>
                  <LoanTransitionForm
                    key={`${loan.id}-proposed-accept`}
                    loanId={loan.id}
                    intent="accept"
                    label="ยอมรับข้อตกลง"
                    variant="glow"
                    confirm="ตรวจสอบจำนวนเงิน วันครบกำหนด และรายละเอียดทั้งหมดถูกต้องแล้วใช่ไหม?"
                  />
                  <LoanTransitionForm
                    key={`${loan.id}-proposed-decline`}
                    loanId={loan.id}
                    intent="decline"
                    label="ปฏิเสธข้อเสนอ"
                    variant="outline"
                  />
                </>
              )}

              {loan.status === 'proposed' && !pendingOnMe && (
                <>
                  <Alert>
                    <ClockIcon />
                    <AlertDescription className="text-sm">
                      กำลังรออีกฝ่ายพิจารณาข้อเสนอ
                    </AlertDescription>
                  </Alert>
                  <LoanTransitionForm
                    key={`${loan.id}-proposed-cancel`}
                    loanId={loan.id}
                    intent="cancel"
                    label="ยกเลิกข้อเสนอ"
                    variant="outline"
                  />
                </>
              )}

              {loan.status === 'accepted' && (
                <>
                  {isLender ? (
                    <LoanTransitionForm
                      key={`${loan.id}-accepted-send`}
                      loanId={loan.id}
                      intent="mark_sent"
                      label="แจ้งว่าโอนเงินจริงแล้ว"
                      variant="glow"
                      confirm="กดยืนยันเฉพาะเมื่อคุณได้โอนเงินจริงให้เพื่อนเรียบร้อยและตรวจสอบปลายทางถูกต้องแล้ว"
                    />
                  ) : (
                    <Alert>
                      <ClockIcon />
                      <AlertDescription className="text-sm">
                        กำลังรอ {loan.lenderName} แจ้งการโอนเงินจริง
                      </AlertDescription>
                    </Alert>
                  )}
                  <LoanTransitionForm
                    key={`${loan.id}-accepted-cancel`}
                    loanId={loan.id}
                    intent="cancel"
                    label="ยกเลิกรายการก่อนโอน"
                    variant="outline"
                    confirm="ต้องการยกเลิกรายการนี้ก่อนแจ้งโอนเงินจริงใช่ไหม?"
                  />
                </>
              )}

              {loan.status === 'transfer_reported' && isBorrower && (
                <LoanTransitionForm
                  key={`${loan.id}-transfer-confirm`}
                  loanId={loan.id}
                  intent="confirm_received"
                  label="ยืนยันว่าได้รับเงินจริง"
                  variant="glow"
                  confirm="ตรวจสอบยอดเงินเข้าบัญชีเรียบร้อยแล้วใช่ไหม? การยืนยันนี้จะเริ่มสถานะกำลังยืม"
                />
              )}

              {loan.status === 'active' && isBorrower && (
                <LoanTransitionForm
                  key={`${loan.id}-active-repay`}
                  loanId={loan.id}
                  intent="mark_repaid"
                  label="แจ้งว่าโอนคืนเงินแล้ว"
                  variant="glow"
                  confirm="กดยืนยันเฉพาะเมื่อคุณได้โอนเงินคืนผู้ให้ยืมเรียบร้อยแล้ว"
                />
              )}

              {loan.status === 'repayment_reported' && isLender && (
                <LoanTransitionForm
                  key={`${loan.id}-repayment-confirm`}
                  loanId={loan.id}
                  intent="confirm_repaid"
                  label="ยืนยันว่าได้รับเงินคืนครบ"
                  variant="glow"
                  confirm="ตรวจสอบยอดเงินคืนเข้าบัญชีเรียบร้อยแล้วใช่ไหม? การยืนยันนี้จะปิดรายการ"
                />
              )}

              {isClosed && (
                <Alert className="border-positive/40 bg-positive-soft/55">
                  <CheckCircle2Icon className="text-positive" />
                  <AlertDescription className="text-sm">
                    รายการนี้ปิดสมบูรณ์ ไม่มีขั้นตอนค้างแล้ว
                  </AlertDescription>
                </Alert>
              )}

              {!['proposed', 'accepted', 'declined', 'cancelled', 'repaid'].includes(
                loan.status,
              ) &&
                !(
                  (loan.status === 'transfer_reported' && isBorrower) ||
                  (loan.status === 'active' && isBorrower) ||
                  (loan.status === 'repayment_reported' && isLender)
                ) && (
                  <Alert>
                    <ClockIcon />
                    <AlertDescription className="text-sm">
                      กำลังรออีกฝ่ายดำเนินการในขั้นตอนนี้
                    </AlertDescription>
                  </Alert>
                )}
            </CardContent>
          </Card>

          <Alert className="border-border bg-card shadow-xs">
            <InfoIcon className="text-info" />
            <AlertTitle>ยืนยันตามยอดจริงเท่านั้น</AlertTitle>
            <AlertDescription className="text-sm">
              การตอบรับข้อเสนอยังไม่ถือว่าได้รับเงิน และการปิดยอดคืนเงินต้องได้รับการยืนยันจากผู้ให้ยืมด้วยเสมอ
            </AlertDescription>
          </Alert>
        </aside>
      </div>
    </AppShell>
  )
}
