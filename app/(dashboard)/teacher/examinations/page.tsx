import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { FileText, ClipboardList } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function TeacherExaminationsPage() {
  const user = await getCurrentUser()

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user?.id || "" },
    include: {
      classes: {
        include: { exams: { include: { class: true } } },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Examinations</h1>
          <p className="text-muted-foreground">
            Create and manage exams for your classes. Welcome back, {user?.firstName || "Teacher"}.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/examinations">Create Exam</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5" /> My Exams
          </CardTitle>
          <CardDescription>Examinations you have created.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="center">Class</TableHead>
                <TableHead className="center">Subject</TableHead>
                <TableHead className="center">Type</TableHead>
                <TableHead className="center">Date</TableHead>
                <TableHead className="center">Max Marks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teacher?.classes.flatMap((c) => c.exams).map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.title}</TableCell>
                  <TableCell className="center text-sm">{e.class?.code} — {e.class?.name}</TableCell>
                  <TableCell className="center text-sm">{e.subject}</TableCell>
                  <TableCell className="center text-sm">{e.examType}</TableCell>
                  <TableCell className="center text-sm">{formatDate(e.examDate)}</TableCell>
                  <TableCell className="center text-sm">{e.maxMarks}</TableCell>
                </TableRow>
              ))}
              {teacher?.classes.flatMap((c) => c.exams).length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No examinations found.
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
