"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"

export const ROLE_ROUTES: Record<string, string[]> = {
  ADMIN: ["/admin", "/account"],
  TEACHER: ["/teacher", "/account"],
  STUDENT: ["/student", "/account"],
}

export const DEFAULT_ROUTE: Record<string, string> = {
  ADMIN: "/admin",
  TEACHER: "/teacher",
  STUDENT: "/student",
}

interface RoleGuardProps {
  role: string | null | undefined
  children: React.ReactNode
}

export default function RoleGuard({ role, children }: RoleGuardProps) {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!role) return

    const allowed = ROLE_ROUTES[role] || ROLE_ROUTES.STUDENT
    const isAllowed = allowed.some((prefix) => pathname.startsWith(prefix))

    if (!isAllowed) {
      router.replace(DEFAULT_ROUTE[role] || "/student")
    }
  }, [role, pathname, router])

  return <>{children}</>
}
