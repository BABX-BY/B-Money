import { Badge } from '@/components/ui/badge'
import { statusFor } from './format'

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link' | 'positive' | 'caution' | 'info' | 'review'

const toneVariantMap: Record<string, BadgeVariant> = {
  amber: 'caution',
  blue: 'info',
  teal: 'positive',
  violet: 'review',
  green: 'positive',
  gray: 'secondary',
}

export function StatusBadge({ status }: { status: string }) {
  const data = statusFor(status)
  const variant = toneVariantMap[data.tone] ?? 'secondary'

  return (
    <Badge variant={variant}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {data.label}
    </Badge>
  )
}
