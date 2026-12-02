'use client'

import { useActionState, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircleIcon,
  ArrowDownLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
  WalletIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { createLoanAction, transitionLoanAction } from '@/app/actions/loans'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { formatDate, formatMoney } from './format'
import {
  compactErrors,
  focusFirstInvalidControl,
  validateAmountField,
  validateDueDateField,
  validatePurposeField,
  type FieldErrors,
} from './validation'

type FriendOption = { id: string; name: string; email: string }
type CreateLoanFieldKey = 'counterpartyId' | 'amount' | 'dueDate' | 'purpose'

const FIELD_DOM_IDS: Record<CreateLoanFieldKey, string> = {
  counterpartyId: 'counterparty-select',
  amount: 'amount',
  dueDate: 'dueDate',
  purpose: 'purpose',
}

const AMOUNT_PRESETS = [500, 1000, 2000, 5000, 10000]

function addDaysToIso(baseIso: string, days: number): string {
  const ms = Date.parse(`${baseIso}T00:00:00.000Z`) + days * 86_400_000
  return new Date(ms).toISOString().slice(0, 10)
}

function getNextMonthEnd(todayIso: string): string {
  const [y, m] = todayIso.split('-').map(Number)
  const endThisMonth = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10)
  if (endThisMonth > todayIso) return endThisMonth
  return new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10)
}

export function CreateLoanForm({
  friends,
  currentUserName,
  defaultFriendId = '',
  defaultKind = 'borrow',
  tomorrowBangkok,
}: {
  friends: FriendOption[]
  currentUserName: string
  defaultFriendId?: string
  defaultKind?: 'borrow' | 'lend'
  tomorrowBangkok: string
}) {
  const [kind, setKind] = useState<'borrow' | 'lend'>(defaultKind)
  const [counterpartyId, setCounterpartyId] = useState(defaultFriendId)
  const [amountInput, setAmountInput] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [purpose, setPurpose] = useState('')
  const [errors, setErrors] = useState<FieldErrors<CreateLoanFieldKey>>({})
  const [state, formAction, pending] = useActionState(createLoanAction, { error: '' })

  const todayBangkok = useMemo(() => addDaysToIso(tomorrowBangkok, -1), [tomorrowBangkok])

  const datePresets = useMemo(
    () => [
      { label: '+7 วัน', value: addDaysToIso(todayBangkok, 7) },
      { label: '+14 วัน', value: addDaysToIso(todayBangkok, 14) },
      { label: 'สิ้นเดือน', value: getNextMonthEnd(todayBangkok) },
      { label: '+30 วัน', value: addDaysToIso(todayBangkok, 30) },
    ],
    [todayBangkok],
  )

  const selectedFriend = friends.find((f) => f.id === counterpartyId)
  const numericAmount = Number(amountInput)
  const previewSatang =
    Number.isFinite(numericAmount) && numericAmount > 0
      ? Math.round(numericAmount * 100)
      : 0

  const borrowerLabel =
    kind === 'borrow'
      ? `${currentUserName} (คุณ)`
      : selectedFriend?.name || 'เพื่อนที่เลือก'
  const lenderLabel =
    kind === 'lend'
      ? `${currentUserName} (คุณ)`
      : selectedFriend?.name || 'เพื่อนที่เลือก'

  function clearError(field: CreateLoanFieldKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const nextErrors = compactErrors<CreateLoanFieldKey>({
      counterpartyId: counterpartyId ? '' : 'กรุณาเลือกเพื่อนที่ต้องการทำรายการ',
      amount: validateAmountField(amountInput),
      dueDate: validateDueDateField(dueDate, tomorrowBangkok),
      purpose: validatePurposeField(purpose),
    })

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setErrors(nextErrors)
      const order: CreateLoanFieldKey[] = ['counterpartyId', 'amount', 'dueDate', 'purpose']
      const firstMissing = order
        .filter((key) => Boolean(nextErrors[key]))
        .map((key) => FIELD_DOM_IDS[key])
      focusFirstInvalidControl(firstMissing)
      return
    }

    setErrors({})
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="border-border bg-card shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl">รายละเอียดข้อตกลง</CardTitle>
          <CardDescription className="text-sm">
            เลือกบทบาท จำนวนเงิน และวันครบกำหนด เพื่อส่งให้อีกฝ่ายตรวจสอบก่อนกดยอมรับ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="counterpartyId" value={counterpartyId} />

            <FieldGroup>
              <FieldSet>
                <FieldLegend variant="label" className="text-sm font-semibold">
                  ประเภทรายการ
                </FieldLegend>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={kind}
                  onValueChange={(value) => {
                    if (value === 'borrow' || value === 'lend') setKind(value)
                  }}
                  className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  <ToggleGroupItem
                    value="borrow"
                    className="h-auto justify-start gap-3 rounded-xl border p-4 text-left data-[state=on]:border-info/55 data-[state=on]:bg-info-soft/50"
                  >
                    <ArrowDownLeftIcon className="text-info" />
                    <span className="flex flex-col">
                      <span className="text-base font-semibold text-foreground">
                        ฉันต้องการขอยืมเงิน
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        ส่งคำขอให้เพื่อนช่วยอนุมัติ
                      </span>
                    </span>
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="lend"
                    className="h-auto justify-start gap-3 rounded-xl border p-4 text-left data-[state=on]:border-positive/55 data-[state=on]:bg-positive-soft/50"
                  >
                    <ArrowUpRightIcon className="text-positive" />
                    <span className="flex flex-col">
                      <span className="text-base font-semibold text-foreground">
                        ฉันต้องการให้เพื่อนยืม
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        ให้เพื่อนกดยอมรับก่อนโอน
                      </span>
                    </span>
                  </ToggleGroupItem>
                </ToggleGroup>
              </FieldSet>

              <Field data-invalid={Boolean(errors.counterpartyId) || undefined}>
                <FieldLabel htmlFor="counterparty-select" className="text-sm font-semibold">
                  {kind === 'borrow' ? 'เลือกเพื่อนที่ต้องการขอยืม' : 'เลือกเพื่อนที่จะให้ยืม'}
                </FieldLabel>
                <Select
                  value={counterpartyId}
                  onValueChange={(value) => {
                    setCounterpartyId(value)
                    clearError('counterpartyId')
                  }}
                >
                  <SelectTrigger
                    id="counterparty-select"
                    className="h-12 w-full rounded-xl text-base"
                    aria-required="true"
                    aria-invalid={Boolean(errors.counterpartyId)}
                  >
                    <SelectValue placeholder="กดเพื่อเลือกชื่อเพื่อนของคุณ…" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectGroup>
                      {friends.map((friend) => (
                        <SelectItem key={friend.id} value={friend.id} className="text-base">
                          {friend.name} ({friend.email})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {errors.counterpartyId && <FieldError>{errors.counterpartyId}</FieldError>}
              </Field>

              <Field data-invalid={Boolean(errors.amount) || undefined}>
                <FieldLabel htmlFor="amount" className="text-sm font-semibold">
                  จำนวนเงิน (บาท)
                </FieldLabel>
                <InputGroup className="h-14 rounded-xl">
                  <InputGroupAddon align="inline-start">
                    <InputGroupText className="text-lg font-bold text-primary">฿</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="amount"
                    name="amount"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    className="font-heading text-2xl font-bold tabular-nums"
                    value={amountInput}
                    aria-required="true"
                    aria-invalid={Boolean(errors.amount)}
                    onChange={(event) => {
                      setAmountInput(event.target.value)
                      clearError('amount')
                    }}
                  />
                </InputGroup>
                {errors.amount && <FieldError>{errors.amount}</FieldError>}

                {/* Top-Up Package Denominations */}
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={amountInput}
                  onValueChange={(value) => {
                    if (value) {
                      setAmountInput(value)
                      clearError('amount')
                    }
                  }}
                  className="grid w-full grid-cols-3 gap-2 pt-1.5 sm:grid-cols-5"
                  aria-label="ตัวเลือกจำนวนเงินด่วน"
                >
                  {AMOUNT_PRESETS.map((preset) => (
                    <ToggleGroupItem
                      key={preset}
                      value={String(preset)}
                      className="h-11 rounded-xl font-heading text-sm font-semibold tabular-nums data-[state=on]:border-primary data-[state=on]:bg-primary/15 data-[state=on]:text-primary"
                    >
                      ฿{preset.toLocaleString('th-TH')}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Field>

              <Field data-invalid={Boolean(errors.dueDate) || undefined}>
                <FieldLabel htmlFor="dueDate" className="text-sm font-semibold">
                  วันครบกำหนดคืนเงิน
                </FieldLabel>
                <Input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  min={tomorrowBangkok}
                  value={dueDate}
                  aria-required="true"
                  aria-invalid={Boolean(errors.dueDate)}
                  onChange={(event) => {
                    setDueDate(event.target.value)
                    clearError('dueDate')
                  }}
                  className="h-12 rounded-xl text-base"
                />
                {errors.dueDate && <FieldError>{errors.dueDate}</FieldError>}
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={dueDate}
                  onValueChange={(value) => {
                    if (value) {
                      setDueDate(value)
                      clearError('dueDate')
                    }
                  }}
                  className="flex-wrap gap-2 pt-1.5"
                  aria-label="ตัวเลือกวันคืนด่วน"
                >
                  {datePresets.map((preset) => (
                    <ToggleGroupItem
                      key={preset.label}
                      value={preset.value}
                      className="h-10 rounded-lg px-3.5 text-sm data-[state=on]:border-primary data-[state=on]:bg-primary/15 data-[state=on]:text-primary"
                    >
                      {preset.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Field>

              <Field data-invalid={Boolean(errors.purpose) || undefined}>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="purpose" className="text-sm font-semibold">
                    รายละเอียดข้อตกลง / เหตุผล
                  </FieldLabel>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {purpose.length} / 500
                  </span>
                </div>
                <Textarea
                  id="purpose"
                  name="purpose"
                  rows={4}
                  maxLength={500}
                  value={purpose}
                  aria-required="true"
                  aria-invalid={Boolean(errors.purpose)}
                  onChange={(event) => {
                    setPurpose(event.target.value)
                    clearError('purpose')
                  }}
                  placeholder="เช่น ค่าตั๋วเดินทาง ค่าใช้จ่ายฉุกเฉิน คืนสิ้นเดือน…"
                  className="rounded-xl text-base"
                />
                {errors.purpose ? (
                  <FieldError>{errors.purpose}</FieldError>
                ) : (
                  <FieldDescription className="text-sm">
                    กรอกอย่างน้อย 5 ตัวอักษร ข้อความนี้จะแก้ไขไม่ได้หลังกดส่ง
                  </FieldDescription>
                )}
              </Field>
            </FieldGroup>

            <Alert className="border-info/35 bg-info-soft/45">
              <InfoIcon className="text-info" />
              <AlertTitle>ข้อกำหนดของ B Money</AlertTitle>
              <AlertDescription className="text-sm">
                ดอกเบี้ยและค่าธรรมเนียมเป็น ฿0.00 เสมอ หลังอีกฝ่ายยอมรับแล้วยังต้องรอผู้ให้ยืมแจ้งโอนและผู้ยืมยืนยันรับเงินจริง
              </AlertDescription>
            </Alert>

            {state.error && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" variant="glow" size="lg" className="h-12 w-full text-base" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {pending
                ? 'กำลังสร้างรายการ…'
                : kind === 'borrow'
                  ? 'ส่งคำขอยืมเงิน'
                  : 'ส่งข้อเสนอให้ยืม'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Live Pass Preview */}
      <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
        <Card className="relative overflow-hidden border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/12 shadow-lg">
          <BorderBeam
            duration={8}
            size={190}
            colorFrom="var(--primary)"
            colorTo="var(--info)"
          />
          <CardHeader className="border-b border-border">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <WalletIcon className="size-4 text-primary" aria-hidden="true" />
                <span>ตัวอย่างบัตรข้อตกลง</span>
              </CardTitle>
              <Badge variant="caution">รอคำตอบ</Badge>
            </div>
            <CardDescription className="text-sm">
              {kind === 'borrow' ? 'รายการขอยืมเงิน' : 'รายการเสนอให้ยืม'} • ดอกเบี้ย ฿0.00
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-5">
            <div>
              <span className="text-sm font-medium text-muted-foreground">ยอดเงินตามข้อตกลง</span>
              <p className="font-heading text-3xl font-bold tracking-tight tabular-nums text-foreground">
                {formatMoney(previewSatang)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-background/80 p-3.5 text-sm backdrop-blur-sm">
              <div className="min-w-0">
                <span className="text-xs text-muted-foreground">ผู้ให้ยืม</span>
                <p className="truncate font-semibold text-foreground">{lenderLabel}</p>
              </div>
              <ArrowRightIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 text-right">
                <span className="text-xs text-muted-foreground">ผู้ยืม</span>
                <p className="truncate font-semibold text-foreground">{borrowerLabel}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">วันกำหนดคืน</span>
              <span className="font-semibold text-foreground">
                {dueDate ? formatDate(dueDate) : 'ยังไม่ได้เลือกวัน'}
              </span>
            </div>

            <Separator />

            <p className="text-sm leading-relaxed text-muted-foreground">
              {purpose.trim() || 'รายละเอียดเหตุผลที่คุณระบุจะแสดงตรงนี้ให้อีกฝ่ายอ่านก่อนตอบรับ'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">ขั้นตอนหลังส่งรายการ</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
            <div className="flex gap-2.5">
              <span className="font-heading font-bold text-primary">1.</span>
              <span>เพื่อนตรวจสอบจำนวนเงิน วันคืน และกดยอมรับข้อตกลง</span>
            </div>
            <div className="flex gap-2.5">
              <span className="font-heading font-bold text-primary">2.</span>
              <span>ผู้ให้ยืมโอนเงินจริงนอกแอป แล้วกดแจ้งว่าโอนแล้ว</span>
            </div>
            <div className="flex gap-2.5">
              <span className="font-heading font-bold text-primary">3.</span>
              <span>ผู้ยืมตรวจสอบยอดเข้าบัญชีแล้วกดยืนยันรับเงิน</span>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  )
}

export function LoanTransitionForm({
  loanId,
  intent,
  label,
  variant = 'default',
  confirm,
}: {
  loanId: string
  intent: string
  label: string
  variant?: 'default' | 'outline' | 'secondary' | 'destructive' | 'glow'
  confirm?: string
}) {
  const [state, formAction, pending] = useActionState(transitionLoanAction, { error: '' })
  const [open, setOpen] = useState(false)

  if (!confirm) {
    return (
      <form action={formAction} className="flex flex-col gap-2">
        <input type="hidden" name="loanId" value={loanId} />
        <Button
          type="submit"
          variant={variant}
          size="lg"
          name="intent"
          value={intent}
          className="h-11 w-full text-base"
          disabled={pending}
        >
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? 'กำลังบันทึก…' : label}
        </Button>
        {state.error && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}
      </form>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant={variant} size="lg" className="h-11 w-full text-base">
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label}</AlertDialogTitle>
          <AlertDialogDescription>{confirm}</AlertDialogDescription>
        </AlertDialogHeader>

        {state.error && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>ยกเลิก</AlertDialogCancel>
          <form action={formAction}>
            <input type="hidden" name="loanId" value={loanId} />
            <Button
              type="submit"
              name="intent"
              value={intent}
              variant={
                variant === 'destructive'
                  ? 'destructive'
                  : variant === 'glow'
                    ? 'glow'
                    : 'default'
              }
              disabled={pending}
            >
              {pending && <Spinner data-icon="inline-start" />}
              {pending ? 'กำลังบันทึก…' : 'ยืนยันดำเนินการ'}
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function CopySummaryButton({ summaryText }: { summaryText: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      toast.success('คัดลอกสรุปข้อตกลงแล้ว')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('ไม่สามารถคัดลอกข้อความได้')
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()}>
      {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
      {copied ? 'คัดลอกแล้ว' : 'คัดลอกสรุป'}
    </Button>
  )
}
