'use client'

import { useActionState, useState, type FormEvent } from 'react'
import { AlertCircleIcon, CheckIcon, Trash2Icon, UserPlusIcon, XIcon } from 'lucide-react'
import {
  removeFriendAction,
  respondFriendRequestAction,
  sendFriendRequestAction,
} from '@/app/actions/friends'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { focusFirstInvalidControl, validateEmailField } from './validation'

export function AddFriendForm() {
  const [state, formAction, pending] = useActionState(sendFriendRequestAction, { error: '' })
  const [emailError, setEmailError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const message = validateEmailField(String(data.get('email') ?? ''), 'กรุณากรอกอีเมลของเพื่อน')
    if (message) {
      event.preventDefault()
      setEmailError(message)
      focusFirstInvalidControl(['friendEmail'])
      return
    }
    setEmailError('')
  }

  return (
    <form action={formAction} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={Boolean(emailError) || undefined}>
          <FieldLabel htmlFor="friendEmail" className="text-sm font-semibold">
            อีเมลของเพื่อน
          </FieldLabel>
          <Input
            id="friendEmail"
            name="email"
            type="email"
            spellCheck={false}
            autoComplete="off"
            placeholder="friend@example.com"
            className="h-11 text-base"
            aria-required="true"
            aria-invalid={Boolean(emailError)}
            onChange={() => {
              if (emailError) setEmailError('')
            }}
          />
          {emailError ? (
            <FieldError>{emailError}</FieldError>
          ) : (
            <FieldDescription className="text-sm">
              เพื่อนต้องมีบัญชี B Money แล้วจึงจะค้นหาและรับคำขอได้
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" variant="glow" size="lg" className="h-11 w-full text-base" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : <UserPlusIcon data-icon="inline-start" />}
        {pending ? 'กำลังส่งคำขอ…' : 'ส่งคำขอเป็นเพื่อน'}
      </Button>
    </form>
  )
}

export function RespondFriendRequestForm({ requestId }: { requestId: string }) {
  const [state, formAction, pending] = useActionState(respondFriendRequestAction, { error: '' })

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="requestId" value={requestId} />
      <div className="flex items-center gap-2">
        <Button
          size="default"
          variant="glow"
          type="submit"
          name="decision"
          value="accept"
          disabled={pending}
        >
          {pending ? <Spinner data-icon="inline-start" /> : <CheckIcon data-icon="inline-start" />}
          ยอมรับ
        </Button>
        <Button
          size="default"
          variant="outline"
          type="submit"
          name="decision"
          value="decline"
          disabled={pending}
        >
          <XIcon data-icon="inline-start" />
          ปฏิเสธ
        </Button>
      </div>
      {state.error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
    </form>
  )
}

export function RemoveFriendButton({
  friendId,
  friendName,
  hasOpenLoans,
}: {
  friendId: string
  friendName: string
  hasOpenLoans: boolean
}) {
  const [state, formAction, pending] = useActionState(removeFriendAction, { error: '' })
  const [open, setOpen] = useState(false)

  if (hasOpenLoans) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label={`ลบ ${friendName} ไม่ได้เพราะยังมีรายการเปิดอยู่`}
            >
              <Trash2Icon />
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>ปิดรายการที่เปิดอยู่กับเพื่อนคนนี้ก่อนจึงจะลบได้</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`ลบ ${friendName} ออกจากรายชื่อเพื่อน`}
        >
          <Trash2Icon className="text-muted-foreground hover:text-destructive" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>ลบ {friendName} ออกจากรายชื่อเพื่อน?</AlertDialogTitle>
          <AlertDialogDescription>
            ประวัติรายการยืมในอดีตที่ปิดยอดแล้วจะยังคงอยู่ แต่คุณจะไม่สามารถสร้างรายการใหม่กับเพื่อนคนนี้ได้จนกว่าจะส่งคำขอเป็นเพื่อนใหม่อีกครั้ง
          </AlertDialogDescription>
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
            <input type="hidden" name="friendId" value={friendId} />
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {pending ? 'กำลังลบ…' : 'ลบเพื่อน'}
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
