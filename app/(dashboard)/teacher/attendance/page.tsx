import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { Clock, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function TeacherAttendancePage() {
  const user = await getCurrentUser()

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user?.id || "" },
    include: {
      classes: true,
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Mark Attendance</h1>
          <p className="text-muted-foreground">
            Mark daily attendance for your classes. Welcome back, {user?.firstName || "Teacher"}.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-8 lg:col-span-9">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" /> Attendance Records
              </CardTitle>
              <CardDescription>Select a class to mark or view attendance.</CardDescription>
            </CardHeader>
            <CardContent>
              {teacher?.classes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No classes assigned to mark attendance.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Class</TableHead>
                      <TableHead className="center">Students</TableHead>
                      <TableHead className="center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teacher?.classes.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell className="center text-sm">0</TableCell>
                        <TableCell className="center">
                          <Button asChild size="sm">
                            <Link href={`/teacher/attendance/${c.id}`}>Mark Attendance</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {teacher?.classes.map((c) => (
                <Button key={c.id} asChild size="sm" className="w-full justify-start gap-2">
                  <Link href={`/teacher/attendance/${c.id}`}>
                    <Clock className="h-4 w-4" /> {c.name}
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
