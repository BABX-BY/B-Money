import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronLeftIcon, UsersIcon } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { getBangkokDateString, isLoanWaitingForUser } from '@/components/format'
import { CreateLoanForm } from '@/components/loan-forms'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { requireUser } from '@/lib/auth'
import { listFriendRequests, listFriends, listLoans } from '@/lib/data'

export const metadata: Metadata = { title: 'สร้างรายการ' }

export default async function NewLoanPage({
  searchParams,
}: {
  searchParams: Promise<{ friend?: string; kind?: string }>
}) {
  const user = await requireUser()
  const [friends, requests, loans, params] = await Promise.all([
    listFriends(user.id),
    listFriendRequests(user.id),
    listLoans(user.id),
    searchParams,
  ])

  const actionLoansCount = loans.filter((loan) => isLoanWaitingForUser(loan, user.id)).length
  const incomingFriendsCount = requests.filter(
    (request) => request.status === 'pending' && request.recipientId === user.id,
  ).length

  const defaultFriendId =
    params.friend && friends.some((f) => f.id === params.friend) ? params.friend : ''
  const defaultKind = params.kind === 'lend' ? 'lend' : 'borrow'
  const tomorrowBangkok = getBangkokDateString(1)

  return (
    <AppShell
      user={user}
      title="สร้างข้อตกลงใหม่"
      subtitle="ส่งคำขอยืมหรือเสนอให้เพื่อนยืม พร้อมกำหนดวันคืนให้ชัดเจน"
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
      {friends.length ? (
        <CreateLoanForm
          friends={friends}
          currentUserName={user.name}
          defaultFriendId={defaultFriendId}
          defaultKind={defaultKind}
          tomorrowBangkok={tomorrowBangkok}
        />
      ) : (
        <Card className="border-border/75 bg-card/85 backdrop-blur-md">
          <CardContent className="pt-6">
            <Empty className="border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>เพิ่มเพื่อนก่อนสร้างรายการ</EmptyTitle>
                <EmptyDescription>
                  ทั้งสองฝ่ายต้องตอบรับเป็นเพื่อนกันก่อน จึงจะส่งคำขอยืมหรือข้อเสนอได้
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="glow" asChild>
                  <Link href="/friends">ไปหน้าเพื่อน</Link>
                </Button>
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      )}
    </AppShell>
  )
}
