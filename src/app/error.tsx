'use client'

import Link from 'next/link'
import { AlertCircleIcon, ChevronLeftIcon } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <div className="mb-2">
            <BrandMark />
          </div>
          <CardTitle>ไม่สามารถเชื่อมต่อระบบได้ชั่วคราว</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>เกิดข้อผิดพลาดในการโหลดข้อมูล</AlertTitle>
            <AlertDescription>
              {error.message || 'กรุณาตรวจสอบว่า Backend B Money กำลังทำงาน แล้วลองใหม่อีกครั้ง'}
            </AlertDescription>
          </Alert>

          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" onClick={() => reset()}>
              ลองใหม่อีกครั้ง
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">
                <ChevronLeftIcon data-icon="inline-start" />
                กลับหน้าแรก
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
