"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Users,
  User,
  UserPlus,
  Clock,
  List,
  BarChart3,
  CreditCard,
  FileText,
  Settings,
  Shield,
  School,
  LogOut,
  ChevronRight,
  Menu,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface SidebarProps {
  user?: { name?: string | null; email?: string | null; role?: string | null; avatar?: string | null }
}

const NAV_ITEMS: Record<string, Array<{ label: string; href: string; icon: React.ElementType }>> = {
  ADMIN: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Students", href: "/admin/students", icon: UserPlus },
    { label: "Teachers", href: "/admin/teachers", icon: Users },
    { label: "Classes", href: "/admin/classes", icon: School },
    { label: "Attendance", href: "/admin/attendance", icon: Clock },
    { label: "Examinations", href: "/admin/examinations", icon: FileText },
    { label: "Fees", href: "/admin/fees", icon: CreditCard },
    { label: "Academic Records", href: "/admin/academic-records", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  TEACHER: [
    { label: "Dashboard", href: "/teacher", icon: LayoutDashboard },
    { label: "My Classes", href: "/teacher/classes", icon: School },
    { label: "Attendance", href: "/teacher/attendance", icon: Clock },
    { label: "Examinations", href: "/teacher/examinations", icon: FileText },
    { label: "Results", href: "/teacher/results", icon: BarChart3 },
  ],
  STUDENT: [
    { label: "Dashboard", href: "/student", icon: LayoutDashboard },
    { label: "Attendance", href: "/student/attendance", icon: Clock },
    { label: "Examinations", href: "/student/examinations", icon: FileText },
    { label: "Results", href: "/student/results", icon: BarChart3 },
    { label: "Fees", href: "/student/fees", icon: CreditCard },
  ],
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const role = user?.role || "STUDENT"
  const items = NAV_ITEMS[role] || NAV_ITEMS.STUDENT

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-background border-r border-border flex-shrink-0 transition-all duration-300 overflow-hidden" style={{ width: collapsed ? 72 : 256 }}>
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        {!collapsed && (
          <>
            <span className="text-xl font-bold text-primary tracking-tight">EduManage</span>
            <button onClick={() => setCollapsed(!collapsed)} className="ml-auto p-1 text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </>
        )}
        {collapsed && (
          <button onClick={() => setCollapsed(!collapsed)} className="p-1 text-muted-foreground hover:text-foreground">
            <Menu className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-2 mb-3 rounded-lg hover:bg-muted cursor-pointer transition-colors group">
            {user.avatar ? (
              <img src={user.avatar} alt="avatar" className="h-10 w-10 rounded-full object-cover border border-border" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-medium text-sm">
                {user.name?.split(' ').map((n) => n[0]).join('')?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
            </div>
          </div>
        )}

        <nav className="space-y-1">
          {items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors mb-1",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive ? null : null)} />
                <span className={cn("whitespace-nowrap", collapsed ? "hidden" : undefined)}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
              {user?.name?.split(' ').map((n) => n[0]).join('')?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-foreground truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user?.role}</p>
            </div>
            <ChevronRight className="ml-auto h-4 w-4 opacity-50" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem className="text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-sm">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-sm text-destructive" onClick={() => { window.location.href = '/api/auth/logout' }}>
              <div className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Sign out
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}

function DropdownMenuSeparator() {
  return <div className="-mx-1 h-[1px] bg-border my-1" />
}
