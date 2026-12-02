'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { BarChart3Icon } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatMoney } from '@/components/format'

const chartConfig = {
  amount: {
    label: 'มูลค่ารวม',
  },
  lent: {
    label: 'ให้ยืมอยู่',
    color: 'var(--chart-1)',
  },
  borrowed: {
    label: 'กำลังยืม',
    color: 'var(--chart-2)',
  },
  proposed: {
    label: 'รออนุมัติ',
    color: 'var(--chart-3)',
  },
  repaid: {
    label: 'ปิดยอดแล้ว',
    color: 'var(--chart-4)',
  },
} satisfies ChartConfig

export function DashboardChart({
  activeLentSatang,
  activeBorrowedSatang,
  proposedSatang,
  repaidSatang,
}: {
  activeLentSatang: number
  activeBorrowedSatang: number
  proposedSatang: number
  repaidSatang: number
}) {
  const totalSatang = activeLentSatang + activeBorrowedSatang + proposedSatang + repaidSatang
  const hasData = totalSatang > 0

  const chartData = [
    {
      category: 'lent',
      label: 'ให้ยืมอยู่',
      amountSatang: activeLentSatang,
      amount: Number((activeLentSatang / 100).toFixed(2)),
      fill: 'var(--chart-1)',
    },
    {
      category: 'borrowed',
      label: 'กำลังยืม',
      amountSatang: activeBorrowedSatang,
      amount: Number((activeBorrowedSatang / 100).toFixed(2)),
      fill: 'var(--chart-2)',
    },
    {
      category: 'proposed',
      label: 'รออนุมัติ',
      amountSatang: proposedSatang,
      amount: Number((proposedSatang / 100).toFixed(2)),
      fill: 'var(--chart-3)',
    },
    {
      category: 'repaid',
      label: 'ปิดยอดแล้ว',
      amountSatang: repaidSatang,
      amount: Number((repaidSatang / 100).toFixed(2)),
      fill: 'var(--chart-4)',
    },
  ]

  return (
    <Card className="relative overflow-hidden border-border bg-card shadow-xs">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pb-2">
        <div className="flex flex-col gap-1">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3Icon className="size-5 text-primary" aria-hidden="true" />
            <span>สัดส่วนวงเงินในระบบ</span>
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            เปรียบเทียบยอดที่ให้ยืม กำลังยืม รอการยืนยัน และยอดที่ปิดจบแล้ว
          </CardDescription>
        </div>
        <div className="rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-right">
          <div className="text-xs font-medium text-muted-foreground">หมุนเวียนรวม</div>
          <div className="font-mono text-sm font-bold tabular-nums text-foreground">
            {formatMoney(totalSatang)}
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 overflow-hidden pt-2">
        {!hasData ? (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/25 px-4 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary/12 text-primary">
              <BarChart3Icon className="size-5" aria-hidden="true" />
            </div>
            <p className="text-base font-semibold text-foreground">ยังไม่มีข้อมูลกระแสเงินในบัญชี</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              เมื่อมีรายการขอยืม ให้เพื่อนยืม หรือปิดยอดแล้ว กราฟเปรียบเทียบจะแสดงที่นี่อัตโนมัติ
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <ChartContainer config={chartConfig} className="h-44 w-full min-w-0">
              <BarChart
                accessibilityLayer
                data={chartData}
                margin={{ top: 10, right: 8, left: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={13}
                />
                <YAxis hide />
                <ChartTooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                  content={
                    <ChartTooltipContent
                      nameKey="category"
                      hideLabel
                      formatter={(value, _name, item) => {
                        const entry = item?.payload as { label?: string; fill?: string } | undefined
                        const num = typeof value === 'number' ? value : Number(value ?? 0)
                        return (
                          <div className="flex w-full items-center justify-between gap-4">
                            <span className="flex items-center gap-2 text-muted-foreground">
                              <span
                                className="size-2.5 shrink-0 rounded-[3px]"
                                style={{ backgroundColor: entry?.fill ?? 'var(--primary)' }}
                              />
                              <span>{entry?.label ?? 'มูลค่า'}</span>
                            </span>
                            <span className="font-semibold tabular-nums text-foreground">
                              {num.toLocaleString('th-TH', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}{' '}
                              บาท
                            </span>
                          </div>
                        )
                      }}
                    />
                  }
                />
                <Bar dataKey="amount" radius={[10, 10, 4, 4]} maxBarSize={56} />
              </BarChart>
            </ChartContainer>

            {/* Clear scannable legend strip for all ages */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {chartData.map((item) => (
                <div
                  key={item.category}
                  className="flex flex-col gap-0.5 rounded-xl border border-border bg-muted/35 px-3 py-2"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.fill }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-heading text-sm font-bold tabular-nums text-foreground">
                    {formatMoney(item.amountSatang)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
