import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { Users, School, Clock, BarChart3 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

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

export default async function TeacherDashboardPage() {
  const user = await getCurrentUser()

  const teacher: any = await prisma.teacher.findUnique({
    where: { userId: user?.id || "" },
    include: {
      classes: { include: { _count: { select: { enrollments: true } } } },
    },
  })

  const totalClasses = teacher?.classes.length || 0
  const totalStudents = teacher?.classes.reduce((acc: any, c: any) => acc + c._count.enrollments, 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your classes, attendance, and examinations. Welcome back,{" "}
            {user?.firstName || "Teacher"}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/teacher/attendance">Mark Attendance</Link>
          </Button>
          <Button asChild>
            <Link href="/teacher/examinations">Create Exam</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="My Classes" value={totalClasses} icon={School} color="text-blue-500" />
        <StatCard title="Students" value={totalStudents} icon={Users} color="text-green-500" />
        <StatCard title="Attendance" value="—" icon={Clock} color="text-orange-500" />
      </div>

      {teacher && (
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-7 lg:col-span-8">
            <Card>
              <CardHeader>
                <CardTitle>My Classes</CardTitle>
                <CardDescription>Classes you are teaching.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teacher.classes.map((c: any) => (
                    <div key={c.id} className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.code} • {c.gradeLevel} {c.section}
                        </p>
                      </div>
                      <Badge>{c._count.enrollments} students</Badge>
                    </div>
                  ))}
                  {teacher.classes.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No classes assigned.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
