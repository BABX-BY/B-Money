'use client'

import { useActionState, useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircleIcon, EyeIcon, EyeOffIcon, KeyRoundIcon, SaveIcon } from 'lucide-react'
import { toast } from 'sonner'
import { changePasswordAction, updateProfileAction } from '@/app/actions/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import {
  compactErrors,
  focusFirstInvalidControl,
  validateConfirmPasswordField,
  validateNameField,
  validatePasswordField,
  type FieldErrors,
} from './validation'

type PasswordFieldKey = 'currentPassword' | 'newPassword' | 'confirmPassword'

export function ProfileSettingsForm({
  initialName,
  email,
}: {
  initialName: string
  email: string
}) {
  const [state, formAction, pending] = useActionState(updateProfileAction, {
    error: '',
    success: '',
  })
  const [nameError, setNameError] = useState('')

  useEffect(() => {
    if (state.success) {
      toast.success(state.success)
    }
  }, [state.success])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const message = validateNameField(String(data.get('name') ?? ''))
    if (message) {
      event.preventDefault()
      setNameError(message)
      focusFirstInvalidControl(['profile-name'])
      return
    }
    setNameError('')
  }

  return (
    <form action={formAction} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FieldGroup>
        <Field data-invalid={Boolean(nameError) || undefined}>
          <FieldLabel htmlFor="profile-name" className="text-sm font-semibold">
            ชื่อที่แสดงให้เพื่อนเห็น
          </FieldLabel>
          <Input
            id="profile-name"
            name="name"
            type="text"
            defaultValue={initialName}
            maxLength={80}
            className="h-11 text-base"
            aria-required="true"
            aria-invalid={Boolean(nameError)}
            onChange={() => {
              if (nameError) setNameError('')
            }}
          />
          {nameError ? (
            <FieldError>{nameError}</FieldError>
          ) : (
            <FieldDescription className="text-sm">
              ชื่อนี้จะแสดงในรายชื่อเพื่อนและรายการยืมทั้งหมดของคุณ
            </FieldDescription>
          )}
        </Field>

        <Field data-disabled>
          <FieldLabel htmlFor="profile-email" className="text-sm font-semibold">
            อีเมลบัญชี
          </FieldLabel>
          <Input id="profile-email" type="email" value={email} className="h-11 text-base" disabled readOnly />
          <FieldDescription className="text-sm">
            ล็อกอีเมลไว้เพื่อป้องกันความสับสนของคู่สัญญาและการเข้าถึงบัญชี
          </FieldDescription>
        </Field>
      </FieldGroup>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="glow" size="lg" className="h-11 px-6 text-base" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : <SaveIcon data-icon="inline-start" />}
          {pending ? 'กำลังบันทึก…' : 'บันทึกการเปลี่ยนแปลง'}
        </Button>
      </div>
    </form>
  )
}

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, {
    error: '',
    success: '',
  })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<FieldErrors<PasswordFieldKey>>({})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.success) {
      toast.success(state.success)
      formRef.current?.reset()
      setErrors({})
    }
  }, [state.success])

  function clearError(field: PasswordFieldKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const currentValue = String(data.get('currentPassword') ?? '')
    const newValue = String(data.get('newPassword') ?? '')
    const confirmValue = String(data.get('confirmPassword') ?? '')

    const nextErrors = compactErrors<PasswordFieldKey>({
      currentPassword: currentValue ? '' : 'กรุณากรอกรหัสผ่านปัจจุบันของคุณ',
      newPassword: validatePasswordField(newValue, {
        minLength: 12,
        emptyMessage: 'กรุณากรอกรหัสผ่านใหม่',
        tooShortLabel: 'รหัสผ่านใหม่',
      }),
      confirmPassword: validateConfirmPasswordField(confirmValue, newValue),
    })

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setErrors(nextErrors)
      const domIdMap: Record<PasswordFieldKey, string> = {
        currentPassword: 'currentPassword',
        newPassword: 'newPassword',
        confirmPassword: 'confirmNewPassword',
      }
      const order: PasswordFieldKey[] = ['currentPassword', 'newPassword', 'confirmPassword']
      focusFirstInvalidControl(
        order.filter((key) => Boolean(nextErrors[key])).map((key) => domIdMap[key]),
      )
      return
    }

    setErrors({})
  }

  return (
    <form ref={formRef} action={formAction} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FieldGroup>
        <Field data-invalid={Boolean(errors.currentPassword) || undefined}>
          <FieldLabel htmlFor="currentPassword" className="text-sm font-semibold">
            รหัสผ่านปัจจุบัน
          </FieldLabel>
          <InputGroup className="h-11">
            <InputGroupInput
              id="currentPassword"
              name="currentPassword"
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="กรอกรหัสผ่านเดิม…"
              className="text-base"
              aria-required="true"
              aria-invalid={Boolean(errors.currentPassword)}
              onChange={() => clearError('currentPassword')}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? 'ซ่อนรหัสผ่านปัจจุบัน' : 'แสดงรหัสผ่านปัจจุบัน'}
              >
                {showCurrent ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.currentPassword && <FieldError>{errors.currentPassword}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.newPassword) || undefined}>
          <FieldLabel htmlFor="newPassword" className="text-sm font-semibold">
            รหัสผ่านใหม่
          </FieldLabel>
          <InputGroup className="h-11">
            <InputGroupInput
              id="newPassword"
              name="newPassword"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="อย่างน้อย 12 ตัวอักษร…"
              className="text-base"
              aria-required="true"
              aria-invalid={Boolean(errors.newPassword)}
              onChange={() => {
                clearError('newPassword')
                clearError('confirmPassword')
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'ซ่อนรหัสผ่านใหม่' : 'แสดงรหัสผ่านใหม่'}
              >
                {showNew ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.newPassword && <FieldError>{errors.newPassword}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.confirmPassword) || undefined}>
          <FieldLabel htmlFor="confirmNewPassword" className="text-sm font-semibold">
            ยืนยันรหัสผ่านใหม่
          </FieldLabel>
          <InputGroup className="h-11">
            <InputGroupInput
              id="confirmNewPassword"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="กรอกรหัสผ่านใหม่อีกครั้ง…"
              className="text-base"
              aria-required="true"
              aria-invalid={Boolean(errors.confirmPassword)}
              onChange={() => clearError('confirmPassword')}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'ซ่อนการยืนยันรหัสผ่าน' : 'แสดงการยืนยันรหัสผ่าน'}
              >
                {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.confirmPassword && <FieldError>{errors.confirmPassword}</FieldError>}
        </Field>

        <Field orientation="horizontal">
          <Checkbox id="revokeOtherSessions" name="revokeOtherSessions" defaultChecked />
          <FieldLabel htmlFor="revokeOtherSessions" className="text-sm font-normal">
            ออกจากระบบบนอุปกรณ์อื่นทั้งหมดหลังเปลี่ยนรหัสผ่าน
          </FieldLabel>
        </Field>
      </FieldGroup>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="glow" size="lg" className="h-11 px-6 text-base" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : <KeyRoundIcon data-icon="inline-start" />}
          {pending ? 'กำลังอัปเดต…' : 'เปลี่ยนรหัสผ่าน'}
        </Button>
      </div>
    </form>
  )
}
