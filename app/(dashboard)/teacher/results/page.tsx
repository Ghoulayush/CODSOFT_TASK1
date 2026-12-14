import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { BarChart3, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function TeacherResultsPage() {
  const user = await getCurrentUser()

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user?.id || "" },
    include: {
      classes: {
        include: {
          exams: {
            include: {
              results: { include: { student: { select: { studentId: true, user: true } } } },
            },
          },
        },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Results</h1>
          <p className="text-muted-foreground">
            View and manage student results. Welcome back, {user?.firstName || "Teacher"}.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" /> Results by Class
              </CardTitle>
              <CardDescription>Exam results for your classes.</CardDescription>
            </CardHeader>
            <CardContent>
              {teacher?.classes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No classes assigned.</p>
              ) : (
                <div className="space-y-4">
                  {teacher?.classes.map((cls) => (
                    <div key={cls.id} className="border rounded-lg p-4 bg-muted/50">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{cls.name}</h3>
                        <span className="text-xs font-medium text-muted-foreground">{cls.code}</span>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead className="center">Exam</TableHead>
                            <TableHead className="center">Marks</TableHead>
                            <TableHead className="center">Grade</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {cls.exams?.flatMap((e) =>
                            e.results.map((r) => (
                              <TableRow key={r.id}>
                                <TableCell className="font-medium text-sm">
                                  {r.student.studentId} — {r.student.user?.firstName} {r.student.user?.lastName}
                                </TableCell>
                                <TableCell className="center text-sm">{e.title}</TableCell>
                                <TableCell className="center text-sm">
                                  {r.marksObtained}/{e.maxMarks}
                                </TableCell>
                                <TableCell className="center">
                                  <Badge variant="secondary">{r.grade}</Badge>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                          {cls.exams?.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                                No exams for this class.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
