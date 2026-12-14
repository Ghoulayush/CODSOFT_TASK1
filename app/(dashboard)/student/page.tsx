import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate, formatCurrency } from "@/lib/utils"
import { Users, School, Clock, FileText, CreditCard } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface StatCardProps {
  title: string
  value: number | string
  icon: React.ElementType
  color: string
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", color)} />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

export default async function StudentDashboardPage() {
  const user = await getCurrentUser()

  const student: any = await prisma.student.findUnique({
    where: { userId: user?.id || "" },
    include: {
      enrollments: { include: { class: true } },
      attendance: { take: 5, orderBy: [{ date: "desc" }], include: { class: true } },
      results: { take: 5, orderBy: [{ id: "desc" }], include: { exam: true } },
      feePayments: { take: 5, orderBy: [{ paymentDate: "desc" }] },
    },
  })

  const enrolledClasses = student?.enrollments.filter((e: any) => e.isActive).length || 0
  const presentDays = student?.attendance.filter((a: any) => a.status === "PRESENT").length || 0
  const totalAttendance = student?.attendance.length || 0
  const attendanceRate = totalAttendance > 0 ? Math.round((presentDays / totalAttendance) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Student Dashboard</h1>
          <p className="text-muted-foreground">
            Track your attendance, results, and fees. Welcome back,{" "}
            {user?.firstName || "Student"}.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Enrolled Classes" value={enrolledClasses} icon={School} color="text-blue-500" />
        <StatCard title="Attendance Rate" value={`${attendanceRate}%`} icon={Clock} color="text-green-500" />
        <StatCard title="Results" value={student?.results.length || 0} icon={FileText} color="text-purple-500" />
        <StatCard title="Fee Balance" value="—" icon={CreditCard} color="text-orange-500" />
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 lg:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>My Classes</CardTitle>
              <CardDescription>Classes you are enrolled in.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {student?.enrollments
                  .filter((e: any) => e.isActive)
                  .map((e: any) => (
                    <div key={e.id} className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{e.class.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {e.class.code} • {e.class.gradeLevel} {e.class.section}
                        </p>
                      </div>
                    </div>
                  ))}
                {student?.enrollments.filter((e: any) => e.isActive).length === 0 && (
                  <p className="text-center text-muted-foreground py-4">Not enrolled in any classes.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Recent Results</CardTitle>
              <CardDescription>Your latest exam results.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {student?.results.map((r: any) => (
                  <div key={r.id} className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{r.exam.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.exam.subject} • {r.exam.examType}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{r.marksObtained}/{r.exam.maxMarks}</p>
                      <Badge variant={r.grade ? "secondary" : "outline"}>
                        {r.grade || "—"}
                      </Badge>
                    </div>
                  </div>
                ))}
                {student?.results.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No results yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-5 lg:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Attendance</CardTitle>
              <CardDescription>Your attendance records.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {student?.attendance.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between p-2 border rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">{formatDate(a.date)}</p>
                      <p className="text-xs text-muted-foreground">{a.class?.name || "—"}</p>
                    </div>
                    <Badge
                      variant={
                        a.status === "PRESENT"
                          ? "secondary"
                          : a.status === "LATE"
                            ? "outline"
                            : "destructive"
                      }
                    >
                      {a.status.charAt(0) + a.status.slice(1).toLowerCase()}
                    </Badge>
                  </div>
                ))}
                {student?.attendance.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No attendance records.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
              <CardDescription>Your latest fee payments.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {student?.feePayments.map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between p-2 border rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">{p.method}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(p.paymentDate)}</p>
                    </div>
                    <p className="text-sm font-medium">{formatCurrency(Number(p.amount))}</p>
                  </div>
                ))}
                {student?.feePayments.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No payments yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
