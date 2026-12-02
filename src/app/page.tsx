import Link from 'next/link'
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  FileCheck2Icon,
  HandshakeIcon,
  HistoryIcon,
  SendIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  WifiIcon,
} from 'lucide-react'
import { redirect } from 'next/navigation'
import { BrandMark } from '@/components/brand-mark'
import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { NumberTicker } from '@/components/ui/number-ticker'
import { Separator } from '@/components/ui/separator'
import { getCurrentUser } from '@/lib/auth'

const workflowSteps = [
  {
    step: 'ขั้นตอนที่ 1',
    title: 'สร้างรายการข้อตกลง',
    detail: 'เลือกเพื่อนที่เพิ่มกันไว้แล้ว กรอกจำนวนเงิน วันกำหนดคืน และเหตุผลให้เข้าใจง่าย',
    Icon: FileCheck2Icon,
    badgeClass: 'bg-info-soft text-info border-info/30',
  },
  {
    step: 'ขั้นตอนที่ 2',
    title: 'ตรวจสอบและตอบรับ',
    detail: 'อีกฝ่ายอ่านรายละเอียดแล้วกดยอมรับก่อนเริ่มรายการ เพื่อความเข้าใจตรงกันทั้งสองคน',
    Icon: UserCheckIcon,
    badgeClass: 'bg-caution-soft text-caution border-caution/30',
  },
  {
    step: 'ขั้นตอนที่ 3',
    title: 'แจ้งโอนและกดรับเงิน',
    detail: 'ผู้ให้ยืมแจ้งโอนผ่านธนาคารตามปกติ แล้วผู้ยืมกดยืนยันเมื่อได้รับเงินเข้าบัญชีครบ',
    Icon: SendIcon,
    badgeClass: 'bg-primary/15 text-primary border-primary/30',
  },
  {
    step: 'ขั้นตอนที่ 4',
    title: 'ปิดยอดและเก็บประวัติ',
    detail: 'เมื่อคืนเงินครบ ผู้ให้ยืมกดยืนยันรับคืน ระบบจะอัปเดตยอดสุทธิและบันทึกหลักฐานให้อัตโนมัติ',
    Icon: CheckCircle2Icon,
    badgeClass: 'bg-positive-soft text-positive border-positive/30',
  },
]

const trustPillars = [
  {
    title: 'ปลอดภัย ไม่ผูกบัญชีธนาคาร',
    description:
      'B Money เป็นสมุดจดบันทึกและติดตามสถานะเท่านั้น คุณโอนเงินผ่านแอปธนาคารที่ใช้งานประจำได้เองอย่างสบายใจ',
    Icon: ShieldCheckIcon,
  },
  {
    title: 'ดูง่าย สรุปยอดรายคนให้ทันที',
    description:
      'แยกชัดเจนว่ายอดไหนกำลังยืมหรือให้เพื่อนยืม พร้อมคำนวณยอดคงเหลือสุทธิกับเพื่อนแต่ละคนให้อ่านง่ายในหน้าเดียว',
    Icon: HandshakeIcon,
  },
  {
    title: 'บันทึกวันเวลาครบทุกขั้นตอน',
    description:
      'ทุกการตอบรับ การแจ้งโอน และการคืนเงิน ถูกเก็บไว้ย้อนดูได้ตลอด หมดกังวลเรื่องจำยอดหรือวันที่ผิดพลาด',
    Icon: HistoryIcon,
  },
]

export default async function HomePage() {
  const user = await getCurrentUser()
  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="หน้าแรก B Money">
            <BrandMark />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3" aria-label="การเข้าถึงบัญชี">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">เข้าสู่ระบบ</Link>
            </Button>
            <Button variant="glow" size="sm" asChild>
              <Link href="/register">เปิดบัญชีฟรี</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:pt-14 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                <span>ใช้งานง่ายทุกวัย • บันทึกยืม-คืนเงิน 0% ดอกเบี้ย</span>
              </div>

              <h1 className="font-heading text-3xl leading-[1.2] font-bold tracking-tight text-balance text-foreground sm:text-5xl">
                จดบันทึกการยืมเงินระหว่างเพื่อน ให้อ่านง่าย ชัดเจนทั้งสองฝ่าย
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
                แยกขั้นตอนการขอ การตอบรับ และการยืนยันรับเงินไว้อย่างเป็นระเบียบ
                ตัวอักษรใหญ่สบายตา ไม่มีค่าธรรมเนียมแฝง และเก็บประวัติย้อนหลังครบทุกขั้นตอน
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="glow" size="lg" className="h-12 px-6 text-base" asChild>
                  <Link href="/register">
                    สร้างบัญชีใช้งานฟรี
                    <ArrowRightIcon data-icon="inline-end" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-12 px-6 text-base" asChild>
                  <Link href="/login">เข้าสู่ระบบเดิม</Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-border pt-6">
                <div>
                  <div className="font-heading text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                    2 ฝ่าย
                  </div>
                  <div className="text-sm text-muted-foreground">กดยืนยันตรงกัน</div>
                </div>
                <div>
                  <div className="font-heading text-xl font-bold tabular-nums text-positive sm:text-2xl">
                    0%
                  </div>
                  <div className="text-sm text-muted-foreground">ไม่มีดอกเบี้ยแฝง</div>
                </div>
                <div>
                  <div className="font-heading text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                    6 ขั้น
                  </div>
                  <div className="text-sm text-muted-foreground">ดูสถานะเข้าใจง่าย</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Showcase Pass */}
            <div className="flex flex-col gap-4 lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/12 p-6 shadow-xl sm:p-7">
                <BorderBeam
                  duration={8}
                  size={220}
                  colorFrom="var(--primary)"
                  colorTo="var(--info)"
                />

                {/* Card Top Strip */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      aria-hidden="true"
                      className="flex h-8 w-11 items-center justify-center rounded-md border border-caution/45 bg-linear-to-br from-caution/30 via-caution/15 to-transparent p-1"
                    >
                      <div className="h-full w-full rounded-[2px] border border-caution/45" />
                    </div>
                    <WifiIcon
                      className="size-4 rotate-90 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <Badge variant="positive" className="border border-positive/35 text-xs">
                    ยืนยันครบ 2 ฝ่ายแล้ว
                  </Badge>
                </div>

                {/* Main Balance Display */}
                <div className="mt-7 flex flex-col gap-1">
                  <span className="text-sm font-medium text-muted-foreground">
                    บัตรข้อตกลง B Money (ตัวอย่าง)
                  </span>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-heading text-4xl font-bold tracking-tight tabular-nums text-foreground">
                      ฿<NumberTicker value={5000} />.00
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">ยอดคงค้างสุทธิ</span>
                  </div>
                </div>

                {/* Counterparty Meta */}
                <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background/75 p-4 backdrop-blur-sm sm:grid-cols-3">
                  <div>
                    <div className="text-xs text-muted-foreground">ผู้ให้ยืม</div>
                    <div className="truncate text-base font-semibold text-foreground">พิมพ์ชนก ว.</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">ผู้ยืม</div>
                    <div className="truncate text-base font-semibold text-foreground">กวินท์ ศ.</div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 sm:text-right">
                    <div className="text-xs text-muted-foreground">กำหนดคืน</div>
                    <div className="flex items-center gap-1 text-base font-semibold tabular-nums text-positive sm:justify-end">
                      <ClockIcon className="size-4" aria-hidden="true" />
                      <span>อีก 12 วัน</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact Transaction Milestone Strip */}
              <Card className="border-border bg-card shadow-sm">
                <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-foreground">ตัวอย่างสถานะความคืบหน้า</span>
                    <span className="font-mono text-xs text-muted-foreground">รายการที่ #041</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2 rounded-full bg-positive" />
                      <span className="truncate text-xs font-medium text-foreground">
                        ส่งคำขอ
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2 rounded-full bg-positive" />
                      <span className="truncate text-xs font-medium text-foreground">
                        ตอบรับแล้ว
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2 rounded-full bg-positive" />
                      <span className="truncate text-xs font-medium text-foreground">
                        รับเงินครบ
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2 rounded-full bg-primary/35" />
                      <span className="truncate text-xs font-semibold text-primary">
                        รอคืนยอด
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <Separator />

        {/* 4-Step Flow Section */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                ขั้นตอนใช้งานง่าย ชัดเจนตั้งแต่ต้นจนปิดยอด
              </h2>
              <p className="max-w-2xl text-base text-muted-foreground">
                ออกแบบให้ทุกวัยอ่านง่าย ลดความสับสนหรือลืมยอดด้วยระบบสลับกันกดยืนยันทีละขั้น
              </p>
            </div>
            <Button variant="outline" size="default" asChild className="w-fit">
              <Link href="/register">เริ่มต้นใช้งานทันที</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map(({ step, title, detail, Icon, badgeClass }) => (
              <Card
                key={step}
                className="relative overflow-hidden border-border bg-card shadow-xs transition-colors hover:border-primary/45"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex size-11 items-center justify-center rounded-xl border ${badgeClass}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">{step}</span>
                  </div>
                  <CardTitle className="mt-3 text-lg">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                    {detail}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        {/* 3 Trust Pillars */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-5 md:grid-cols-3">
            {trustPillars.map(({ title, description, Icon }) => (
              <Card key={title} className="border-border bg-card shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/12 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="mt-3 text-lg">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-6">
          <BrandMark />
          <p>B Money ใช้บันทึกข้อตกลงและสถานะเท่านั้น ไม่มีการเชื่อมต่อบัญชีธนาคารหรือโอนเงินในแอป</p>
        </div>
      </footer>
    </div>
  )
}
