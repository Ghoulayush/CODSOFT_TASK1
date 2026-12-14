import { getCurrentUser } from "@/lib/auth"
import { User, Mail, Shield, CalendarClock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default async function AccountPage() {
  const user = await getCurrentUser()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Settings</h1>
        <p className="text-muted-foreground">
          Manage your profile and account information.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" /> Profile
            </CardTitle>
            <CardDescription>Your personal details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-lg font-semibold">
                {(user?.firstName?.[0] || "") + (user?.lastName?.[0] || "") || "U"}
              </div>
              <div>
                <p className="text-lg font-semibold">
                  {user?.firstName} {user?.lastName}
                </p>
                <Badge variant="secondary" className="mt-1 capitalize">
                  {user?.role?.toLowerCase()}
                </Badge>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Email</span>
                <span className="ml-auto font-medium">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Role</span>
                <span className="ml-auto font-medium capitalize">
                  {user?.role?.toLowerCase()}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <CalendarClock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Status</span>
                <span className="ml-auto">
                  <Badge variant={user?.isActive ? "secondary" : "destructive"}>
                    {user?.isActive ? "Active" : "Inactive"}
                  </Badge>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Keep your account secure.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Your password is stored securely using bcrypt hashing. Password changes
              are handled by your institution administrator.
            </p>
            <p>
              Sign out from the profile menu in the top-right corner when using a
              shared computer.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
