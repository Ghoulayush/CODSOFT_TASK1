import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function StudentAttendancePage() {
  const user = await getCurrentUser()

  const student = await prisma.student.findUnique({
    where: { userId: user?.id || "" },
    include: {
      attendance: {
        take: 20,
        orderBy: [{ date: "desc" }],
        include: { class: true },
      },
    },
  })

  const presentDays = student?.attendance.filter((a) => a.status === "PRESENT").length || 0
  const total = student?.attendance.length || 0
  const rate = total > 0 ? Math.round((presentDays / total) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Attendance</h1>
          <p className="text-muted-foreground">
            View your attendance records. Welcome back, {user?.firstName || "Student"}.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
                <p className="text-2xl font-bold">{rate}%</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Clock className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Present</p>
                <p className="text-2xl font-bold">{presentDays}</p>
              </div>
              <div className="text-right">
                <Badge variant="secondary">{presentDays}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Absent</p>
                <p className="text-2xl font-bold">{total - presentDays}</p>
              </div>
              <div className="text-right">
                <Badge variant="destructive">{total - presentDays}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Days</p>
                <p className="text-2xl font-bold">{total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" /> Attendance History
          </CardTitle>
          <CardDescription>Your daily attendance records.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {student?.attendance.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{formatDate(a.date)}</TableCell>
                  <TableCell className="text-sm">{a.class?.name}</TableCell>
                  <TableCell className="center">
                    <Badge
                      variant={
                        a.status === "PRESENT"
                          ? "secondary"
                          : a.status === "LATE"
                            ? "default"
                            : "destructive"
                      }
                    >
                      {a.status.charAt(0) + a.status.slice(1).toLowerCase()}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {student?.attendance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                    No attendance records found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
