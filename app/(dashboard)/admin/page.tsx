import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate, formatCurrency } from "@/lib/utils"
import {
  Users,
  UserPlus,
  Clock,
  CreditCard,
  FileText,
  BarChart3,
  TrendingUp,
  AlertCircle,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

interface StatCardProps {
  title: string
  value: number | string
  change: string
  trend: "up" | "down" | "neutral"
  icon: React.ElementType
  color: string
}

function StatCard({ title, value, change, trend, icon: Icon, color }: StatCardProps) {
  const trendColor = trend === "up" ? "text-green-600" : trend === "down" ? "text-destructive" : "text-muted-foreground"
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", color)} />
      </CardHeader>
      <CardContent>
        <div className="-mx-4 -mt-2 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">
              <span className={cn("flex items-center gap-1", trendColor)}>
                {trend === "up" ? <TrendingUp className="h-3 w-3" /> : trend === "down" ? <AlertCircle className="h-3 w-3" /> : null}
                {change}
              </span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

export default async function AdminDashboardPage() {
  const user = await getCurrentUser()

  const [totalStudents, totalTeachers, totalClasses, pendingFees] = await Promise.all([
    prisma.student.count(),
    prisma.teacher.count(),
    prisma.class.count(),
    prisma.fee.count({ where: { status: "PENDING" } }),
  ])

  const recentStudents: any = await prisma.student.findMany({
    take: 5,
    orderBy: [{ admissionDate: "desc" }] as any,
    include: { user: { select: { email: true } } },
  })

  const recentFees: any = await prisma.fee.findMany({
    take: 5,
    orderBy: [{ issuedAt: "desc" }] as any,
    include: { student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } } },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your institution. Welcome back, {user?.firstName || "Administrator"}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/admin/students">Add Student</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/fees">Manage Fees</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Students" value={totalStudents} change="+12%" trend="up" icon={Users} color="text-blue-500" />
        <StatCard title="Total Teachers" value={totalTeachers} change="+4%" trend="up" icon={UserPlus} color="text-green-500" />
        <StatCard title="Classes" value={totalClasses} change="+2" trend="neutral" icon={FileText} color="text-purple-500" />
        <StatCard title="Pending Fees" value={pendingFees} change="$0 collected" trend="neutral" icon={CreditCard} color="text-orange-500" />
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Students</CardTitle>
              <CardDescription>Latest enrolled students.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentStudents.map((s: any) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.studentId}</TableCell>
                      <TableCell>
                        {s.user?.firstName} {s.user?.lastName}
                      </TableCell>
                      <TableCell>{s.user?.email}</TableCell>
                      <TableCell>{s.gradeLevel || "—"}</TableCell>
                      <TableCell>{formatDate(s.admissionDate)}</TableCell>
                    </TableRow>
                  ))}
                  {recentStudents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-4">
                        No students yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-5 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Fees</CardTitle>
              <CardDescription>Latest issued invoices.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentFees.map((f: any) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-medium">
                        {f.student.studentId} — {f.student.user?.firstName} {f.student.user?.lastName}
                      </TableCell>
                      <TableCell>{f.title}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(Number(f.amount))}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={f.status === "PAID" ? "secondary" : "outline"}>
                          {f.status.charAt(0) + f.status.slice(1).toLowerCase()}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {recentFees.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                        No fees issued.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
