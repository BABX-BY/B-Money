'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from 'cn'
import { LayoutGridIcon, PlusCircleIcon, SettingsIcon, UsersIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export type NavBadges = {
  loans?: number
  friends?: number
}

const navItems = [
  { href: '/dashboard', label: 'ภาพรวมบัญชี', Icon: LayoutGridIcon, badgeKey: 'loans' as const },
  { href: '/friends', label: 'รายชื่อเพื่อน', Icon: UsersIcon, badgeKey: 'friends' as const },
  { href: '/loans/new', label: 'สร้างข้อตกลง', Icon: PlusCircleIcon, badgeKey: null },
  { href: '/settings', label: 'ตั้งค่าบัญชี', Icon: SettingsIcon, badgeKey: null },
]

function isRouteActive(pathname: string, href: string): boolean {
  if (pathname === href) return true
  if (href === '/dashboard' && pathname.startsWith('/loans/') && pathname !== '/loans/new') {
    return true
  }
  return false
}

export function NavLinks({
  badges,
  onNavigate,
}: {
  badges?: NavBadges
  onNavigate?: () => void
}) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col gap-1.5" aria-label="เมนูหลัก">
      {navItems.map(({ href, label, Icon, badgeKey }) => {
        const active = isRouteActive(pathname, href)
        const count = badgeKey ? badges?.[badgeKey] ?? 0 : 0

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group flex h-11 items-center justify-between gap-2.5 rounded-xl border px-3.5 text-[15px] font-medium transition-colors',
              active
                ? 'border-primary/30 bg-primary/12 text-foreground shadow-xs'
                : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted/70 hover:text-foreground',
            )}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon
                className={cn(
                  'size-5 shrink-0 transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground',
                )}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </span>
            {count > 0 && (
              <Badge variant="caution" className="tabular-nums">
                {count}
              </Badge>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
