import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import { BarChart3, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function StudentResultsPage() {
  const user = await getCurrentUser()

  const student = await prisma.student.findUnique({
    where: { userId: user?.id || "" },
    include: {
      results: {
        take: 20,
        orderBy: [{ id: "desc" }],
        include: { exam: true },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Results</h1>
          <p className="text-muted-foreground">
            View your exam results. Welcome back, {user?.firstName || "Student"}.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" /> Exam Results
          </CardTitle>
          <CardDescription>Your marks and grades across examinations.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam</TableHead>
                <TableHead className="center">Subject</TableHead>
                <TableHead className="center">Type</TableHead>
                <TableHead className="center">Date</TableHead>
                <TableHead className="center">Marks</TableHead>
                <TableHead className="center">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {student?.results.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.exam.title}</TableCell>
                  <TableCell className="center text-sm">{r.exam.subject}</TableCell>
                  <TableCell className="center text-sm">{r.exam.examType}</TableCell>
                  <TableCell className="center text-sm">{formatDate(r.exam.examDate)}</TableCell>
                  <TableCell className="center text-sm font-medium">
                    {r.marksObtained} / {r.exam.maxMarks}
                  </TableCell>
                  <TableCell className="center">
                    <Badge variant={r.grade ? "secondary" : "outline"}>
                      {r.grade || "—"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {student?.results.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No results found.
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
