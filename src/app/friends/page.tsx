import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2Icon, PlusIcon, ShieldCheckIcon, UsersIcon } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { getInitial } from '@/components/brand-mark'
import { formatDate, formatMoney, isLoanWaitingForUser } from '@/components/format'
import {
  AddFriendForm,
  RemoveFriendButton,
  RespondFriendRequestForm,
} from '@/components/friend-forms'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { requireUser } from '@/lib/auth'
import { listFriendRequests, listFriends, listLoans } from '@/lib/data'

export const metadata: Metadata = { title: 'เพื่อน' }

export default async function FriendsPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; updated?: string; removed?: string }>
}) {
  const user = await requireUser()
  const notice = await searchParams
  const [friends, requests, loans] = await Promise.all([
    listFriends(user.id),
    listFriendRequests(user.id),
    listLoans(user.id),
  ])

  const incoming = requests.filter(
    (request) => request.status === 'pending' && request.recipientId === user.id,
  )
  const outgoing = requests.filter(
    (request) => request.status === 'pending' && request.requesterId === user.id,
  )
  const actionLoansCount = loans.filter((loan) => isLoanWaitingForUser(loan, user.id)).length

  const openLoanCountByFriend = new Map<string, number>()
  const netSatangByFriend = new Map<string, number>()

  for (const loan of loans) {
    const isClosed = ['repaid', 'declined', 'cancelled'].includes(loan.status)
    const friendId = loan.borrowerId === user.id ? loan.lenderId : loan.borrowerId

    if (!isClosed) {
      openLoanCountByFriend.set(friendId, (openLoanCountByFriend.get(friendId) ?? 0) + 1)
    }
    if (['active', 'repayment_reported'].includes(loan.status)) {
      const signed = loan.lenderId === user.id ? loan.amountSatang : -loan.amountSatang
      netSatangByFriend.set(friendId, (netSatangByFriend.get(friendId) ?? 0) + signed)
    }
  }

  return (
    <AppShell
      user={user}
      title="เพื่อนและคำขอ"
      subtitle="จัดการรายชื่อเพื่อนและดูยอดสุทธิคงเหลือของแต่ละคนได้อย่างชัดเจน"
      badges={{ loans: actionLoansCount, friends: incoming.length }}
      action={
        <Button variant="glow" size="sm" asChild>
          <Link href="/loans/new">
            <PlusIcon data-icon="inline-start" />
            สร้างรายการ
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        {notice.sent === '1' && (
          <Alert className="border-positive/40 bg-positive-soft/55">
            <CheckCircle2Icon className="text-positive" />
            <AlertTitle>ส่งคำขอเป็นเพื่อนแล้ว</AlertTitle>
            <AlertDescription>ระบบบันทึกคำขอเรียบร้อย รออีกฝ่ายตอบรับ</AlertDescription>
          </Alert>
        )}
        {notice.updated === '1' && (
          <Alert className="border-positive/40 bg-positive-soft/55">
            <CheckCircle2Icon className="text-positive" />
            <AlertTitle>บันทึกคำตอบเรียบร้อยแล้ว</AlertTitle>
            <AlertDescription>อัปเดตสถานะคำขอเป็นเพื่อนในรายชื่อของคุณแล้ว</AlertDescription>
          </Alert>
        )}
        {notice.removed === '1' && (
          <Alert className="border-positive/40 bg-positive-soft/55">
            <CheckCircle2Icon className="text-positive" />
            <AlertTitle>ลบเพื่อนออกจากรายชื่อแล้ว</AlertTitle>
            <AlertDescription>ประวัติรายการเดิมที่ปิดยอดแล้วยังคงถูกเก็บไว้</AlertDescription>
          </Alert>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="flex min-w-0 flex-col gap-5">
            {(incoming.length > 0 || outgoing.length > 0) && (
              <Card className="border-caution/40 bg-card shadow-xs">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-lg">คำขอเป็นเพื่อน</CardTitle>
                      <CardDescription className="text-sm">
                        ตอบรับเฉพาะคนที่คุณรู้จักและต้องการทำรายการร่วมกัน
                      </CardDescription>
                    </div>
                    <Badge variant="caution" className="tabular-nums">
                      {incoming.length + outgoing.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {incoming.map((request) => (
                    <div
                      key={request.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-caution/35 bg-caution-soft/30 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="border border-primary/30">
                          <AvatarFallback className="bg-primary/15 font-semibold text-primary">
                            {getInitial(request.requesterName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-foreground">
                            {request.requesterName}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {request.requesterEmail} • {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>
                      <RespondFriendRequestForm requestId={request.id} />
                    </div>
                  ))}

                  {outgoing.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="border border-border">
                          <AvatarFallback className="bg-muted font-semibold text-foreground">
                            {getInitial(request.recipientName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-foreground">
                            {request.recipientName}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {request.recipientEmail} • {formatDate(request.createdAt)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="caution">รอเพื่อนตอบรับ</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className="border-border bg-card shadow-xs">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">รายชื่อเพื่อนทั้งหมด</CardTitle>
                    <CardDescription className="text-sm">
                      ดูยอดสุทธิคงเหลือและสร้างรายการร่วมกับเพื่อนได้โดยตรง
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="tabular-nums">
                    {friends.length} คน
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {friends.length ? (
                  <div className="flex flex-col gap-3">
                    {friends.map((friend) => {
                      const openCount = openLoanCountByFriend.get(friend.id) ?? 0
                      const netSatang = netSatangByFriend.get(friend.id) ?? 0

                      return (
                        <div
                          key={friend.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-muted/20 p-4 transition-colors hover:border-primary/40 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar className="border border-primary/25">
                              <AvatarFallback className="bg-linear-to-br from-primary/20 to-info/20 font-semibold text-foreground">
                                {getInitial(friend.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-base font-semibold text-foreground">
                                  {friend.name}
                                </p>
                                {openCount > 0 && (
                                  <Badge variant="outline" className="tabular-nums">
                                    เปิดอยู่ {openCount}
                                  </Badge>
                                )}
                              </div>
                              <p className="truncate text-sm text-muted-foreground">
                                {friend.email}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 sm:justify-end">
                            {netSatang > 0 ? (
                              <Badge variant="positive" className="tabular-nums">
                                เพื่อนยืมสุทธิ {formatMoney(netSatang)}
                              </Badge>
                            ) : netSatang < 0 ? (
                              <Badge variant="info" className="tabular-nums">
                                คุณยืมสุทธิ {formatMoney(Math.abs(netSatang))}
                              </Badge>
                            ) : (
                              <span className="text-sm text-muted-foreground">ไม่มียอดค้าง</span>
                            )}

                            <div className="flex items-center gap-1.5">
                              <Button size="sm" variant="outline" asChild>
                                <Link href={`/loans/new?friend=${friend.id}`}>
                                  <PlusIcon data-icon="inline-start" />
                                  สร้างรายการ
                                </Link>
                              </Button>
                              <RemoveFriendButton
                                friendId={friend.id}
                                friendName={friend.name}
                                hasOpenLoans={openCount > 0}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <Empty className="border border-dashed">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <UsersIcon />
                      </EmptyMedia>
                      <EmptyTitle>ยังไม่มีเพื่อนในรายชื่อ</EmptyTitle>
                      <EmptyDescription className="text-sm">
                        ส่งคำขอด้วยอีเมลของคนที่คุณรู้จักในกล่องด้านข้าง
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}
              </CardContent>
            </Card>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
            <Card className="relative overflow-hidden border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/10 shadow-md">
              <BorderBeam
                duration={10}
                size={160}
                colorFrom="var(--primary)"
                colorTo="var(--info)"
              />
              <CardHeader>
                <CardTitle className="text-lg">เพิ่มเพื่อนใหม่</CardTitle>
                <CardDescription className="text-sm">
                  กรอกอีเมลที่เพื่อนใช้สมัคร B Money
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AddFriendForm />
              </CardContent>
            </Card>

            <Alert className="border-border bg-card shadow-xs">
              <ShieldCheckIcon className="text-primary" />
              <AlertTitle>ตรวจสอบอีเมลก่อนส่งคำขอ</AlertTitle>
              <AlertDescription className="text-sm">
                เพิ่มเฉพาะคนที่คุณรู้จักจริง เมื่ออีกฝ่ายกดยอมรับแล้วจึงจะส่งคำขอยืมหรือเสนอให้ยืมได้
              </AlertDescription>
            </Alert>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
