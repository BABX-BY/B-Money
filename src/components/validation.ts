export type FieldErrors<K extends string = string> = Partial<Record<K, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const AMOUNT_RE = /^\d{1,7}(?:\.\d{1,2})?$/

export function validateEmailField(value: string, emptyMessage = 'กรุณากรอกอีเมล'): string {
  const trimmed = value.trim()
  if (!trimmed) return emptyMessage
  if (!trimmed.includes('@')) {
    return 'กรุณาใส่อีเมลให้ครบถ้วน ต้องมีเครื่องหมาย @ เช่น name@example.com'
  }
  if (!EMAIL_RE.test(trimmed)) {
    return 'รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง เช่น name@example.com'
  }
  return ''
}

export function validateNameField(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return 'กรุณากรอกชื่อที่ต้องการแสดง'
  if (trimmed.length < 2) {
    return `กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร (ตอนนี้กรอกแล้ว ${trimmed.length} ตัว)`
  }
  if (trimmed.length > 80) return 'ชื่อต้องยาวไม่เกิน 80 ตัวอักษร'
  return ''
}

export function validatePasswordField(
  value: string,
  options: {
    minLength?: number
    emptyMessage?: string
    tooShortLabel?: string
  } = {},
): string {
  const { minLength, emptyMessage = 'กรุณากรอกรหัสผ่าน', tooShortLabel = 'รหัสผ่าน' } = options
  if (!value) return emptyMessage
  if (minLength && value.length < minLength) {
    return `${tooShortLabel}ต้องมีอย่างน้อย ${minLength} ตัวอักษร (ตอนนี้กรอกแล้ว ${value.length} ตัว)`
  }
  if (value.length > 128) return `${tooShortLabel}ต้องยาวไม่เกิน 128 ตัวอักษร`
  return ''
}

export function validateConfirmPasswordField(
  confirmValue: string,
  passwordValue: string,
  emptyMessage = 'กรุณากรอกยืนยันรหัสผ่านอีกครั้ง',
): string {
  if (!confirmValue) return emptyMessage
  if (confirmValue !== passwordValue) {
    return 'รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณากรอกให้เหมือนกัน'
  }
  return ''
}

export function validateAmountField(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return 'กรุณากรอกจำนวนเงิน (บาท)'
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num <= 0) {
    return 'กรุณากรอกจำนวนเงินเป็นตัวเลขที่มากกว่า 0 บาท'
  }
  if (num > 1_000_000) {
    return 'จำนวนเงินต่อรายการต้องไม่เกิน 1,000,000 บาท'
  }
  if (!AMOUNT_RE.test(trimmed)) {
    return 'กรุณากรอกทศนิยมไม่เกิน 2 ตำแหน่ง เช่น 500 หรือ 500.50'
  }
  return ''
}

export function validateDueDateField(value: string, minDateIso: string): string {
  if (!value) return 'กรุณาเลือกวันครบกำหนดคืนเงิน'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < minDateIso) {
    return 'วันครบกำหนดต้องเป็นวันพรุ่งนี้เป็นต้นไป'
  }
  return ''
}

export function validatePurposeField(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return 'กรุณากรอกรายละเอียดข้อตกลงหรือเหตุผล'
  if (trimmed.length < 5) {
    return `กรุณากรอกรายละเอียดอย่างน้อย 5 ตัวอักษร (ตอนนี้กรอกแล้ว ${trimmed.length} ตัว)`
  }
  if (trimmed.length > 500) return 'รายละเอียดต้องยาวไม่เกิน 500 ตัวอักษร'
  return ''
}

export function compactErrors<K extends string>(
  raw: Record<K, string>,
): FieldErrors<K> {
  const result: FieldErrors<K> = {}
  for (const key of Object.keys(raw) as K[]) {
    if (raw[key]) {
      result[key] = raw[key]
    }
  }
  return result
}

export function focusFirstInvalidControl(idsInOrder: string[]): void {
  for (const id of idsInOrder) {
    const element = document.getElementById(id)
    if (element && typeof element.focus === 'function') {
      element.focus()
      break
    }
  }
}
