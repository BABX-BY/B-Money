export function formatMoney(amountSatang: number) {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountSatang / 100)
}

export function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Bangkok',
  }).format(date)
}

export function formatDateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Bangkok',
  }).format(date)
}

export function getBangkokDateString(offsetDays = 0): string {
  const bangkokNow = Date.now() + 7 * 60 * 60 * 1000 + offsetDays * 86_400_000
  return new Date(bangkokNow).toISOString().slice(0, 10)
}

export function getDueCountdown(dueDate: string, todayBangkok: string): {
  label: string
  tone: 'normal' | 'soon' | 'overdue'
} | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || !/^\d{4}-\d{2}-\d{2}$/.test(todayBangkok)) {
    return null
  }
  const diffDays = Math.round((Date.parse(dueDate) - Date.parse(todayBangkok)) / 86_400_000)
  if (diffDays < 0) {
    return { label: `เลยกำหนด ${Math.abs(diffDays)} วัน`, tone: 'overdue' }
  }
  if (diffDays === 0) {
    return { label: 'ครบกำหนดวันนี้', tone: 'soon' }
  }
  if (diffDays <= 3) {
    return { label: `อีก ${diffDays} วัน`, tone: 'soon' }
  }
  return { label: `อีก ${diffDays} วัน`, tone: 'normal' }
}

export const loanStatuses: Record<string, { label: string; tone: string; note: string }> = {
  proposed: { label: 'รอคำตอบ', tone: 'amber', note: 'อีกฝ่ายยังไม่ได้ตกลงข้อเสนอนี้' },
  accepted: { label: 'ตกลงแล้ว', tone: 'blue', note: 'รอผู้ให้ยืมแจ้งการโอนเงินจริง' },
  transfer_reported: { label: 'แจ้งโอนแล้ว', tone: 'blue', note: 'รอผู้ยืมยืนยันว่าได้รับเงินจริง' },
  active: { label: 'กำลังยืม', tone: 'teal', note: 'ผู้ยืมยืนยันว่าได้รับเงินจริงแล้ว' },
  repayment_reported: { label: 'แจ้งคืนแล้ว', tone: 'violet', note: 'รอผู้ให้ยืมยืนยันว่าได้รับเงินคืน' },
  repaid: { label: 'คืนครบแล้ว', tone: 'green', note: 'ทั้งสองฝ่ายยืนยันการคืนเงินครบถ้วน' },
  declined: { label: 'ปฏิเสธ', tone: 'gray', note: 'อีกฝ่ายไม่รับข้อเสนอนี้' },
  cancelled: { label: 'ยกเลิก', tone: 'gray', note: 'รายการถูกยกเลิกก่อนการโอนเงิน' },
}

export const eventLabels: Record<string, string> = {
  proposed: 'สร้างข้อเสนอ',
  accepted: 'ตกลงข้อเสนอ',
  declined: 'ปฏิเสธข้อเสนอ',
  cancelled: 'ยกเลิกข้อเสนอ',
  transfer_reported: 'แจ้งว่าโอนเงินแล้ว',
  active: 'ยืนยันว่าได้รับเงินแล้ว',
  repayment_reported: 'แจ้งว่าคืนเงินแล้ว',
  repaid: 'ยืนยันว่าได้รับเงินคืนแล้ว',
}

export const LOAN_STEPS = [
  { key: 'proposed', label: 'ส่งข้อเสนอ', short: 'ข้อเสนอ' },
  { key: 'accepted', label: 'ตกลงร่วมกัน', short: 'ตกลง' },
  { key: 'transfer_reported', label: 'แจ้งโอนเงิน', short: 'แจ้งโอน' },
  { key: 'active', label: 'รับเงินแล้ว', short: 'กำลังยืม' },
  { key: 'repayment_reported', label: 'แจ้งคืนเงิน', short: 'แจ้งคืน' },
  { key: 'repaid', label: 'คืนครบแล้ว', short: 'ปิดยอด' },
] as const

export function loanStepIndex(status: string): number {
  const index = LOAN_STEPS.findIndex((step) => step.key === status)
  return index
}

export function isLoanWaitingForUser(
  loan: {
    status: string
    initiatedById: string
    borrowerId: string
    lenderId: string
  },
  userId: string,
): boolean {
  if (loan.status === 'proposed') return loan.initiatedById !== userId
  if (loan.status === 'accepted') return loan.lenderId === userId
  if (loan.status === 'transfer_reported') return loan.borrowerId === userId
  if (loan.status === 'active') return loan.borrowerId === userId
  if (loan.status === 'repayment_reported') return loan.lenderId === userId
  return false
}

export function statusFor(status: string) {
  return loanStatuses[status] ?? { label: status, tone: 'gray', note: '' }
}
