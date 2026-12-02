'use client'

import Link from 'next/link'
import { useActionState, useState, type FormEvent } from 'react'
import { AlertCircleIcon, EyeIcon, EyeOffIcon } from 'lucide-react'
import { loginAction, registerAction } from '@/app/actions/auth'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import {
  compactErrors,
  focusFirstInvalidControl,
  validateConfirmPasswordField,
  validateEmailField,
  validateNameField,
  validatePasswordField,
  type FieldErrors,
} from './validation'

type AuthFieldKey = 'name' | 'email' | 'password' | 'confirmPassword'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register'
  const [state, formAction, pending] = useActionState(
    registering ? registerAction : loginAction,
    { error: '' },
  )
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<FieldErrors<AuthFieldKey>>({})

  function clearError(field: AuthFieldKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const nameValue = String(data.get('name') ?? '')
    const emailValue = String(data.get('email') ?? '')
    const passwordValue = String(data.get('password') ?? '')
    const confirmValue = String(data.get('confirmPassword') ?? '')

    const nextErrors = compactErrors<AuthFieldKey>({
      name: registering ? validateNameField(nameValue) : '',
      email: validateEmailField(emailValue, 'กรุณากรอกอีเมลของคุณ'),
      password: validatePasswordField(passwordValue, {
        minLength: registering ? 12 : undefined,
        emptyMessage: 'กรุณากรอกรหัสผ่านของคุณ',
      }),
      confirmPassword: registering
        ? validateConfirmPasswordField(confirmValue, passwordValue)
        : '',
    })

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setErrors(nextErrors)
      const order: AuthFieldKey[] = registering
        ? ['name', 'email', 'password', 'confirmPassword']
        : ['email', 'password']
      focusFirstInvalidControl(order.filter((key) => Boolean(nextErrors[key])))
      return
    }

    setErrors({})
  }

  return (
    <form action={formAction} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FieldGroup>
        {registering && (
          <Field data-invalid={Boolean(errors.name) || undefined}>
            <FieldLabel htmlFor="name" className="text-sm font-semibold">
              ชื่อที่แสดงให้เพื่อนเห็น
            </FieldLabel>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="เช่น สมชาย / มินตรา…"
              className="h-11 text-base"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              onChange={() => clearError('name')}
            />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>
        )}

        <Field data-invalid={Boolean(errors.email) || undefined}>
          <FieldLabel htmlFor="email" className="text-sm font-semibold">
            อีเมล
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@example.com"
            className="h-11 text-base"
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            onChange={() => clearError('email')}
          />
          {errors.email && <FieldError>{errors.email}</FieldError>}
        </Field>

        <Field data-invalid={Boolean(errors.password) || undefined}>
          <FieldLabel htmlFor="password" className="text-sm font-semibold">
            รหัสผ่าน
          </FieldLabel>
          <InputGroup className="h-11">
            <InputGroupInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={registering ? 'new-password' : 'current-password'}
              placeholder={registering ? 'ตั้งรหัสผ่านอย่างน้อย 12 ตัว…' : 'กรอกรหัสผ่านของคุณ…'}
              className="text-base"
              aria-required="true"
              aria-invalid={Boolean(errors.password)}
              onChange={() => {
                clearError('password')
                if (registering) clearError('confirmPassword')
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {errors.password && <FieldError>{errors.password}</FieldError>}
        </Field>

        {registering && (
          <Field data-invalid={Boolean(errors.confirmPassword) || undefined}>
            <FieldLabel htmlFor="confirmPassword" className="text-sm font-semibold">
              ยืนยันรหัสผ่านอีกครั้ง
            </FieldLabel>
            <InputGroup className="h-11">
              <InputGroupInput
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="กรอกรหัสผ่านให้ตรงกัน…"
                className="text-base"
                aria-required="true"
                aria-invalid={Boolean(errors.confirmPassword)}
                onChange={() => clearError('confirmPassword')}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-sm"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {errors.confirmPassword ? (
              <FieldError>{errors.confirmPassword}</FieldError>
            ) : (
              <FieldDescription className="text-sm">
                แนะนำให้ใช้รหัสผ่านที่ไม่ซ้ำกับบัญชีอื่น อย่างน้อย 12 ตัวอักษร
              </FieldDescription>
            )}
          </Field>
        )}
      </FieldGroup>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" variant="glow" size="lg" className="h-12 w-full text-base" disabled={pending}>
        {pending && <Spinner data-icon="inline-start" />}
        {pending ? 'กำลังดำเนินการ…' : registering ? 'สร้างบัญชีใช้งาน' : 'เข้าสู่ระบบ'}
      </Button>

      <p className="text-center text-base text-muted-foreground">
        {registering ? 'มีบัญชีอยู่แล้ว?' : 'ยังไม่มีบัญชี?'}{' '}
        <Link
          href={registering ? '/login' : '/register'}
          className="font-semibold text-primary underline underline-offset-4 hover:opacity-80"
        >
          {registering ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกใหม่'}
        </Link>
      </p>
    </form>
  )
}
