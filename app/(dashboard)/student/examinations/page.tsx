import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { FileText, ClipboardList } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function StudentExaminationsPage() {
  const user = await getCurrentUser()

  const student = await prisma.student.findUnique({
    where: { userId: user?.id || "" },
    include: {
      enrollments: {
        where: { isActive: true },
        include: {
          class: {
            include: {
              exams: true,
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
          <h1 className="text-2xl font-bold">Examinations</h1>
          <p className="text-muted-foreground">
            View upcoming and past examinations. Welcome back, {user?.firstName || "Student"}.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" /> Exam Schedule
              </CardTitle>
              <CardDescription>Examinations for your enrolled classes.</CardDescription>
            </CardHeader>
            <CardContent>
              {student?.enrollments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Not enrolled in any classes.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Class</TableHead>
                      <TableHead className="center">Exam Title</TableHead>
                      <TableHead className="center">Subject</TableHead>
                      <TableHead className="center">Type</TableHead>
                      <TableHead className="center">Date</TableHead>
                      <TableHead className="center">Max Marks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {student?.enrollments.flatMap((e) =>
                      e.class.exams.map((exam) => (
                        <TableRow key={exam.id}>
                          <TableCell className="font-medium">{e.class.code} — {e.class.name}</TableCell>
                          <TableCell className="center text-sm">{exam.title}</TableCell>
                          <TableCell className="center text-sm">{exam.subject}</TableCell>
                          <TableCell className="center text-sm">{exam.examType}</TableCell>
                          <TableCell className="center text-sm">{formatDate(exam.examDate)}</TableCell>
                          <TableCell className="center text-sm">{exam.maxMarks}</TableCell>
                        </TableRow>
                      ))
                    )}
                    {student?.enrollments.every((e) => e.class.exams.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No examinations scheduled.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
