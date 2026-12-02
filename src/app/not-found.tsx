import Link from 'next/link'
import { ChevronLeftIcon, FileQuestionIcon } from 'lucide-react'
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

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileQuestionIcon />
              </EmptyMedia>
              <EmptyTitle>ไม่พบหน้าที่ต้องการ</EmptyTitle>
              <EmptyDescription>
                ลิงก์นี้อาจถูกลบ หรือคุณไม่มีสิทธิ์เข้าถึงรายการดังกล่าว
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link href="/dashboard">
                  <ChevronLeftIcon data-icon="inline-start" />
                  กลับหน้าภาพรวม
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
    </main>
  )
}
