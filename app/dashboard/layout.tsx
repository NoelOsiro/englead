"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  User,
  FileText,
  Settings,
  Menu,
  X,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  GraduationCap,
  Award,
  Users,
  Palette,
  ClipboardCheck,
  ListChecks,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthLinks } from "@/components/auth-links"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const dashboardLinks: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/learn", label: "Learn", icon: GraduationCap },
  { href: "/dashboard/awards", label: "Awards", icon: Award },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/ledger", label: "CPD Ledger", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

const adminLinks: (NavItem & { adminOnly?: boolean })[] = [
  { href: "/dashboard/admin", label: "Admin overview", icon: ShieldCheck, exact: true },
  { href: "/dashboard/admin/content-approval", label: "Content approval", icon: ClipboardCheck },
  { href: "/dashboard/admin/ledger-verification", label: "Ledger verification", icon: ListChecks },
  { href: "/dashboard/admin/compliance", label: "Compliance", icon: FileText, adminOnly: true },
  { href: "/dashboard/admin/member-roles", label: "Member roles", icon: Users, adminOnly: true },
  { href: "/dashboard/admin/org-branding", label: "Org branding", icon: Palette, adminOnly: true },
]

function getPageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname === "/dashboard") {
    return { title: "CPD Overview", subtitle: "Track annual points, target progress, and recent entries" }
  }
  if (pathname.startsWith("/dashboard/profile")) {
    return { title: "Member Profile", subtitle: "Manage registration details, discipline, and grade" }
  }
  if (pathname.startsWith("/dashboard/ledger")) {
    return { title: "CPD Ledger", subtitle: "Log manual CPD entries and review status" }
  }
  if (pathname.startsWith("/dashboard/settings")) {
    return { title: "Account Settings", subtitle: "Session preferences and account controls" }
  }
  if (pathname.startsWith("/dashboard/awards")) {
    return { title: "Awards", subtitle: "Milestones and recognition for your CPD journey" }
  }
  if (pathname.startsWith("/dashboard/admin")) {
    return { title: "Administration", subtitle: "Review content, verify CPD and manage the organisation" }
  }
  if (pathname.startsWith("/dashboard/learn")) {
    return { title: "Learn", subtitle: "Access educational resources and training materials" }
  }
  return { title: "EngLead Kenya", subtitle: "Institution of Engineers of Kenya — CPD Portal" }
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [role, setRole] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from("profiles").select("role").eq("user_id", user.id).maybeSingle()
      setRole(data?.role ?? null)
    })
  }, [])

  const staffLinks = role === "admin" ? adminLinks : role === "reviewer" ? adminLinks.filter((l) => !l.adminOnly) : []

  const pageMeta = getPageTitle(pathname)

  const renderLink = (link: NavItem, isCollapsed: boolean, onSelect?: () => void) => {
    const Icon = link.icon
    const active = link.exact
      ? pathname === link.href
      : pathname === link.href || pathname.startsWith(`${link.href}/`)

    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onSelect}
        title={isCollapsed ? link.label : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          isCollapsed ? "justify-center" : "gap-3",
          active
            ? "bg-primary text-primary-foreground shadow-xs"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <Icon className={cn("h-4 w-4 shrink-0 transition-transform", !active && "group-hover:scale-105")} />
        {!isCollapsed && <span className="truncate">{link.label}</span>}
      </Link>
    )
  }

  const renderNavItems = (isCollapsed: boolean, onSelect?: () => void) => (
    <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {dashboardLinks.map((link) => renderLink(link, isCollapsed, onSelect))}
      {staffLinks.length > 0 && (
        <div className="space-y-1 pt-4">
          {isCollapsed ? (
            <div className="mx-3 mb-2 border-t border-border" />
          ) : (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Admin</p>
          )}
          {staffLinks.map((link) => renderLink(link, isCollapsed, onSelect))}
        </div>
      )}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:shrink-0 flex-col border-r border-border bg-card/95 transition-[width] duration-200",
          collapsed ? "lg:w-[72px]" : "lg:w-64"
        )}
      >
        {/* Brand Row */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-semibold tracking-tight text-foreground">
                  EngLead
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  IEK CPD Portal
                </span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              aria-label="Collapse sidebar"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="flex justify-center border-b border-border py-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              aria-label="Expand sidebar"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Primary Links */}
        {renderNavItems(collapsed)}

        {/* Sidebar Footer */}
        <div className="border-t border-border p-3 space-y-2">
          {!collapsed && (
            <div className="rounded-md bg-muted/60 px-3 py-2 text-[11px] text-muted-foreground">
              IEK pilot
            </div>
          )}
          <Link
            href="/"
            title={collapsed ? "Back to home" : undefined}
            className={cn(
              "flex items-center rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed ? "justify-center" : "gap-2.5"
            )}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Back to home</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop & Slide-Over */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-background/80 backdrop-blur-xs"
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-lg">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <Link
                href="/dashboard"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-foreground">EngLead</span>
                  <span className="block text-[11px] text-muted-foreground">IEK CPD Portal</span>
                </div>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                onClick={() => setMobileNavOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {renderNavItems(false, () => setMobileNavOpen(false))}

            <div className="border-t border-border p-3">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to home</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Right Column: Top Header + Page Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 sm:px-6 backdrop-blur-xs">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden shrink-0"
              aria-label="Open navigation menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold leading-tight text-foreground">
                {pageMeta.title}
              </h1>
              <p className="hidden sm:block truncate text-xs text-muted-foreground">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              IEK
            </span>
            <AuthLinks />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}