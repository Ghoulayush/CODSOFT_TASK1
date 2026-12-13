import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import DashboardShell from "@/components/layout/dashboard-shell"
import RoleGuard from "@/components/layout/role-guard"

export const dynamic = "force-dynamic"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <DashboardShell user={user}>
      <RoleGuard role={user.role}>{children}</RoleGuard>
    </DashboardShell>
  )
}
