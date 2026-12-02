import Link from 'next/link'
import { CheckCircle2Icon, ChevronLeftIcon, HistoryIcon, ShieldCheckIcon } from 'lucide-react'
import { BorderBeam } from '@/components/ui/border-beam'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BrandMark } from './brand-mark'
import { ThemeToggle } from './theme-toggle'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left showcase panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-10 lg:flex">
        <Link href="/" aria-label="กลับหน้าแรก B Money" className="w-fit">
          <BrandMark />
        </Link>

        <div className="flex max-w-md flex-col gap-6">
          <div className="relative overflow-hidden rounded-2xl border border-primary/35 bg-linear-to-br from-primary/10 via-card to-info/10 p-6 shadow-lg">
            <BorderBeam
              duration={9}
              size={160}
              colorFrom="var(--primary)"
              colorTo="var(--info)"
            />
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-primary">สมุดบันทึกยืมเงินส่วนตัว</span>
              <span className="text-muted-foreground">ไม่มีดอกเบี้ย 0%</span>
            </div>
            <div className="mt-3 font-heading text-xl font-bold tracking-tight text-foreground">
              ตัวหนังสืออ่านง่าย ชัดเจน ไม่สับสน
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              แยกขั้นตอนการตอบรับ แจ้งโอนเงิน และยืนยันรับเงินไว้อย่างเป็นระบบ
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-balance text-foreground">
              สมุดบันทึกข้อตกลงที่เห็นตรงกันทั้งสองฝ่าย
            </h2>
            <ul className="flex flex-col gap-3.5 text-base text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <CheckCircle2Icon className="size-5 shrink-0 text-positive" aria-hidden="true" />
                <span>ยืนยันครบสองฝ่ายก่อนเริ่มนับสถานะกำลังยืม</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheckIcon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <span>บันทึกข้อตกลงอย่างเดียว ไม่มีค่าธรรมเนียม</span>
              </li>
              <li className="flex items-center gap-2.5">
                <HistoryIcon className="size-5 shrink-0 text-info" aria-hidden="true" />
                <span>เก็บประวัติเหตุการณ์พร้อมวันเวลาย้อนดูได้</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          B Money ใช้บันทึกข้อตกลงและสถานะเท่านั้น ไม่มีการเชื่อมต่อบัญชีธนาคารหรือโอนเงินในแอป
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="flex w-full max-w-md flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ChevronLeftIcon data-icon="inline-start" />
                กลับหน้าแรก
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <div className="lg:hidden">
                <BrandMark />
              </div>
              <ThemeToggle />
            </div>
          </div>

          <Card className="relative overflow-hidden border-border bg-card shadow-lg">
            <BorderBeam
              duration={11}
              size={180}
              colorFrom="var(--primary)"
              colorTo="var(--info)"
            />
            <CardHeader>
              <CardTitle className="text-2xl">{title}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">{subtitle}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
