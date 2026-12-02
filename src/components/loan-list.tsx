'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ChevronRightIcon,
  DownloadIcon,
  FileTextIcon,
  SearchIcon,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getInitial } from './brand-mark'
import { formatDate, formatMoney, getDueCountdown, isLoanWaitingForUser, statusFor } from './format'
import { StatusBadge } from './status-badge'

export type LoanListItem = {
  id: string
  borrowerId: string
  borrowerName: string
  lenderId: string
  lenderName: string
  initiatedById: string
  amountSatang: number
  dueDate: string
  purpose: string
  status: string
  createdAt: string
}

type FilterKey = 'all' | 'action' | 'borrow' | 'lend' | 'closed'
type SortKey = 'newest' | 'amount_desc' | 'due_asc'

const CLOSED_STATUSES = new Set(['repaid', 'declined', 'cancelled'])

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

export function LoanList({
  loans,
  userId,
  todayBangkok,
}: {
  loans: LoanListItem[]
  userId: string
  todayBangkok: string
}) {
  const [filter, setFilter] = useState<FilterKey>('all')
  const [sortBy, setSortBy] = useState<SortKey>('newest')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    let action = 0
    let borrow = 0
    let lend = 0
    let closed = 0
    for (const loan of loans) {
      if (isLoanWaitingForUser(loan, userId)) action += 1
      if (loan.borrowerId === userId) borrow += 1
      else lend += 1
      if (CLOSED_STATUSES.has(loan.status)) closed += 1
    }
    return { all: loans.length, action, borrow, lend, closed }
  }, [loans, userId])

  const filteredLoans = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matched = loans.filter((loan) => {
      if (filter === 'action' && !isLoanWaitingForUser(loan, userId)) return false
      if (filter === 'borrow' && loan.borrowerId !== userId) return false
      if (filter === 'lend' && loan.lenderId !== userId) return false
      if (filter === 'closed' && !CLOSED_STATUSES.has(loan.status)) return false
      if (q) {
        const counterparty = loan.borrowerId === userId ? loan.lenderName : loan.borrowerName
        const haystack = `${counterparty} ${loan.purpose}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    return [...matched].sort((a, b) => {
      if (sortBy === 'amount_desc') return b.amountSatang - a.amountSatang
      if (sortBy === 'due_asc') return a.dueDate.localeCompare(b.dueDate)
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [filter, loans, query, sortBy, userId])

  function handleExportCsv() {
    const headers = ['รายการ', 'ประเภท', 'คู่สัญญา', 'จำนวนเงิน (บาท)', 'ครบกำหนด', 'สถานะ', 'รายละเอียด']
    const rows = filteredLoans.map((loan) => {
      const borrowing = loan.borrowerId === userId
      const counterparty = borrowing ? loan.lenderName : loan.borrowerName
      return [
        loan.id,
        borrowing ? 'ขอยืม' : 'ให้ยืม',
        counterparty,
        (loan.amountSatang / 100).toFixed(2),
        loan.dueDate,
        statusFor(loan.status).label,
        loan.purpose,
      ]
        .map(escapeCsvCell)
        .join(',')
    })

    const csv = `\uFEFF${headers.map(escapeCsvCell).join(',')}\n${rows.join('\n')}`
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `b-money-loans-${todayBangkok}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterKey)}>
          <TabsList className="w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto sm:w-fit">
            <TabsTrigger value="all" className="text-sm">
              ทั้งหมด ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="action" className="text-sm">
              รอคุณยืนยัน ({counts.action})
            </TabsTrigger>
            <TabsTrigger value="borrow" className="text-sm">
              ยืมเข้ามา ({counts.borrow})
            </TabsTrigger>
            <TabsTrigger value="lend" className="text-sm">
              ให้เพื่อนยืม ({counts.lend})
            </TabsTrigger>
            <TabsTrigger value="closed" className="text-sm">
              จบแล้ว ({counts.closed})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <InputGroup className="h-10 w-full sm:max-w-xs sm:flex-1">
            <InputGroupAddon align="inline-start">
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ค้นหาชื่อเพื่อนหรือเหตุผล…"
              aria-label="ค้นหารายการ"
              className="text-sm"
            />
          </InputGroup>

          <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortKey)}>
              <SelectTrigger className="h-10 flex-1 text-sm sm:w-44 sm:flex-none" aria-label="เรียงลำดับรายการ">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  <SelectItem value="newest">ล่าสุดก่อน</SelectItem>
                  <SelectItem value="due_asc">ใกล้ครบกำหนด</SelectItem>
                  <SelectItem value="amount_desc">ยอดเงินสูงสุด</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="default"
              className="h-10"
              onClick={handleExportCsv}
              disabled={filteredLoans.length === 0}
            >
              <DownloadIcon data-icon="inline-start" />
              ส่งออกไฟล์
            </Button>
          </div>
        </div>
      </div>

      {filteredLoans.length ? (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-xl border border-border lg:block">
            <Table>
              <TableHeader className="bg-muted/45">
                <TableRow>
                  <TableHead className="pl-4 text-sm font-semibold">คู่สัญญาและรายละเอียด</TableHead>
                  <TableHead className="text-sm font-semibold">ประเภท</TableHead>
                  <TableHead className="text-sm font-semibold">วันกำหนดคืน</TableHead>
                  <TableHead className="text-right text-sm font-semibold">จำนวนเงิน</TableHead>
                  <TableHead className="pr-4 text-right text-sm font-semibold">สถานะ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLoans.map((loan) => {
                  const borrowing = loan.borrowerId === userId
                  const counterparty = borrowing ? loan.lenderName : loan.borrowerName
                  const yourTurn = isLoanWaitingForUser(loan, userId)
                  const isClosed = CLOSED_STATUSES.has(loan.status)
                  const dueHint = !isClosed ? getDueCountdown(loan.dueDate, todayBangkok) : null

                  return (
                    <TableRow
                      key={loan.id}
                      className={`group transition-colors ${yourTurn ? 'bg-caution-soft/25' : ''}`}
                    >
                      <TableCell className="max-w-xs py-3 pl-4">
                        <Link
                          href={`/loans/${loan.id}`}
                          className="flex items-center gap-3 py-0.5"
                        >
                          <Avatar
                            size="default"
                            className={`border ${
                              borrowing ? 'border-info/35' : 'border-positive/35'
                            }`}
                          >
                            <AvatarFallback
                              className={
                                borrowing
                                  ? 'bg-info-soft text-sm font-semibold text-info'
                                  : 'bg-positive-soft text-sm font-semibold text-positive'
                              }
                            >
                              {getInitial(counterparty)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="flex items-center gap-2 text-base font-semibold text-foreground group-hover:text-primary">
                              <span className="truncate">
                                {borrowing
                                  ? `ยืมจาก ${loan.lenderName}`
                                  : `ให้ ${loan.borrowerName} ยืม`}
                              </span>
                              {yourTurn && <Badge variant="caution">รอคุณยืนยัน</Badge>}
                            </span>
                            <span className="truncate text-sm text-muted-foreground">
                              {loan.purpose}
                            </span>
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/loans/${loan.id}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium"
                        >
                          {borrowing ? (
                            <>
                              <ArrowDownLeftIcon className="size-4 text-info" aria-hidden="true" />
                              <span className="text-info">ขอยืม</span>
                            </>
                          ) : (
                            <>
                              <ArrowUpRightIcon
                                className="size-4 text-positive"
                                aria-hidden="true"
                              />
                              <span className="text-positive">ให้ยืม</span>
                            </>
                          )}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/loans/${loan.id}`} className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {formatDate(loan.dueDate)}
                          </span>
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
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/loans/${loan.id}`}
                          className="font-heading text-base font-bold tabular-nums text-foreground"
                        >
                          {formatMoney(loan.amountSatang)}
                        </Link>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Link
                          href={`/loans/${loan.id}`}
                          className="inline-flex items-center justify-end gap-2"
                        >
                          <StatusBadge status={loan.status} />
                          <ChevronRightIcon
                            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile & Tablet List */}
          <div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border lg:hidden">
            {filteredLoans.map((loan) => {
              const borrowing = loan.borrowerId === userId
              const counterparty = borrowing ? loan.lenderName : loan.borrowerName
              const yourTurn = isLoanWaitingForUser(loan, userId)
              const isClosed = CLOSED_STATUSES.has(loan.status)
              const dueHint = !isClosed ? getDueCountdown(loan.dueDate, todayBangkok) : null

              return (
                <Link
                  key={loan.id}
                  href={`/loans/${loan.id}`}
                  className={`flex flex-col gap-2.5 p-4 transition-colors hover:bg-muted/40 ${
                    yourTurn ? 'bg-caution-soft/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar
                        size="default"
                        className={`border ${borrowing ? 'border-info/35' : 'border-positive/35'}`}
                      >
                        <AvatarFallback
                          className={
                            borrowing
                              ? 'bg-info-soft text-xs font-semibold text-info'
                              : 'bg-positive-soft text-xs font-semibold text-positive'
                          }
                        >
                          {getInitial(counterparty)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate text-base font-semibold text-foreground">
                        {borrowing ? `ยืมจาก ${loan.lenderName}` : `ให้ ${loan.borrowerName} ยืม`}
                      </span>
                    </div>
                    <span className="shrink-0 font-heading text-base font-bold tabular-nums text-foreground">
                      {formatMoney(loan.amountSatang)}
                    </span>
                  </div>

                  <p className="truncate text-sm text-muted-foreground">{loan.purpose}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>คืน {formatDate(loan.dueDate)}</span>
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
                    <div className="flex items-center gap-1.5">
                      {yourTurn && <Badge variant="caution">รอคุณยืนยัน</Badge>}
                      <StatusBadge status={loan.status} />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>ไม่พบรายการที่ตรงกับตัวกรอง</EmptyTitle>
            <EmptyDescription className="text-sm">
              ลองเปลี่ยนแท็บสถานะหรือล้างคำค้นหาเพื่อดูรายการทั้งหมด
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFilter('all')
                setQuery('')
              }}
            >
              แสดงรายการทั้งหมด
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  )
}
