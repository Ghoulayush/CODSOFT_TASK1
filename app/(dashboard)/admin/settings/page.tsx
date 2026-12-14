import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { Settings, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function SettingsPage() {
  const user = await getCurrentUser()

  const systemSettings = await prisma.settings.findMany({
    orderBy: [{ updatedAt: "desc" }],
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Configure system settings and preferences. Welcome back,{" "}
            {user?.firstName || "Administrator"}.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin">Back to Dashboard</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" /> System Settings
          </CardTitle>
          <CardDescription>Manage institution-wide configuration.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {systemSettings.map((s) => (
              <div key={s.id} className="p-4 border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium">{s.key}</p>
                  <p className="text-sm text-muted-foreground">{s.value}</p>
                </div>
                <span className="text-xs font-mono text-muted-foreground">
                  {formatDate(s.updatedAt)}
                </span>
              </div>
            ))}
            {systemSettings.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No system settings configured yet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" /> Account
          </CardTitle>
          <CardDescription>Your administrator account details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{user?.firstName} {user?.lastName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <p className="font-medium capitalize">{user?.role}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant="secondary">{user?.isActive ? "Active" : "Inactive"}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
