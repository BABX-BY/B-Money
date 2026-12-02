'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import {
  ChevronsUpDownIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { logoutAction } from '@/app/actions/auth'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { BrandMark, getInitial } from './brand-mark'
import { NavLinks, type NavBadges } from './nav-links'
import { ThemeToggle } from './theme-toggle'

function UserMenu({ user }: { user: { name: string; email: string } }) {
  const initial = getInitial(user.name)
  const logoutFormRef = useRef<HTMLFormElement>(null)

  return (
    <>
      <form ref={logoutFormRef} action={logoutAction} className="hidden" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-auto w-full justify-between rounded-xl border border-transparent px-2.5 py-2.5 hover:border-border hover:bg-muted/60"
          >
            <span className="flex min-w-0 items-center gap-2.5 text-left">
              <Avatar size="default" className="border border-primary/35">
                <AvatarFallback className="bg-linear-to-br from-primary/20 to-info/20 font-semibold text-foreground">
                  {initial}
                </AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold text-foreground">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </span>
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="truncate font-semibold text-foreground">{user.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <SettingsIcon />
                ตั้งค่าบัญชี
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => logoutFormRef.current?.requestSubmit()}
            >
              <LogOutIcon />
              ออกจากระบบ
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export function AppShell({
  user,
  title,
  subtitle,
  badges,
  action,
  children,
}: {
  user: { name: string; email: string }
  title: string
  subtitle?: string
  badges?: NavBadges
  action?: React.ReactNode
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/95 backdrop-blur-xl md:sticky md:top-0 md:flex md:h-screen">
        <div className="flex h-16 items-center px-4">
          <Link href="/dashboard" aria-label="B Money ภาพรวม">
            <BrandMark />
          </Link>
        </div>
        <Separator />
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-3.5">
          <NavLinks badges={badges} />
        </div>
        <div className="mx-3.5 mb-3 rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShieldCheckIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>บันทึกสองฝ่ายโปร่งใส</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            ทุกยอดกู้ยืมและคืนเงินต้องยืนยันร่วมกัน ไม่มีดอกเบี้ยแฝง
          </p>
        </div>
        <Separator />
        <div className="p-2.5">
          <UserMenu user={user} />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  aria-label="เปิดเมนูนำทาง"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col p-0">
                <SheetHeader className="border-b px-4 py-3.5">
                  <SheetTitle>
                    <BrandMark />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-3.5">
                  <NavLinks badges={badges} onNavigate={() => setMobileOpen(false)} />
                </div>
                <Separator />
                <div className="p-2.5">
                  <UserMenu user={user} />
                </div>
              </SheetContent>
            </Sheet>

            <span className="truncate font-heading text-base font-bold text-foreground md:hidden">
              {title}
            </span>
            <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground lg:inline-flex">
              <span className="size-2 shrink-0 rounded-full bg-positive" aria-hidden="true" />
              <span>สมุดบันทึกข้อตกลง • ดอกเบี้ย 0%</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {action}
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-base text-muted-foreground text-pretty">{subtitle}</p>
              )}
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
