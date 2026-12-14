import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { School, Users, Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function TeacherClassesPage() {
  const user = await getCurrentUser()

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user?.id || "" },
    include: {
      classes: {
        include: { _count: { select: { enrollments: true } } },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Classes</h1>
          <p className="text-muted-foreground">
            Classes you are teaching. Welcome back, {user?.firstName || "Teacher"}.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5" /> My Classes
          </CardTitle>
          <CardDescription>View your assigned classes and enrolled students.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="center">Grade</TableHead>
                <TableHead className="center">Section</TableHead>
                <TableHead className="center">Room</TableHead>
                <TableHead className="center">Students</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teacher?.classes.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.code}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell className="center text-sm">{c.gradeLevel}</TableCell>
                  <TableCell className="center text-sm">{c.section}</TableCell>
                  <TableCell className="center text-sm">{c.roomNumber}</TableCell>
                  <TableCell className="center text-sm">{c._count.enrollments}</TableCell>
                </TableRow>
              ))}
              {teacher?.classes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No classes assigned.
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
