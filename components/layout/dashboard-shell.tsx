"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import Header from "@/components/layout/header"
import Sidebar from "@/components/layout/sidebar"

interface DashboardShellProps {
  user?: {
    firstName?: string | null
    lastName?: string | null
    email?: string | null
    role?: string | null
    avatar?: string | null
  }
  children: React.ReactNode
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const sidebarUser = user
    ? {
        name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      }
    : undefined

  return (
    <div className="flex h-screen bg-background">
      <Sidebar user={sidebarUser} />
      <div className="flex-1 flex flex-col overflow-hidden ml-64 sm:ml-[256px] lg:ml-[256px]">
        <Header />
        <main className="flex-1 overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
