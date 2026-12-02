import { cn } from 'cn'

export function getInitial(name: string): string {
  const trimmed = name.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'B'
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)} translate="no">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-info text-primary-foreground shadow-md shadow-primary/25 ring-1 ring-primary/30"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.3}>
          <path d="M7 5h6.5a3.5 3.5 0 0 1 0 7H7V5Z" />
          <path d="M7 12h7.5a3.5 3.5 0 0 1 0 7H7v-7Z" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-base font-bold tracking-tight text-foreground">
          B Money
        </span>
        <span className="mt-1 text-xs font-medium text-primary">
          สมุดบันทึกยืมเงิน
        </span>
      </span>
    </span>
  )
}
