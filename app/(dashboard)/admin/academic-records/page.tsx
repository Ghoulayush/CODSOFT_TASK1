import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate, formatCurrency } from "@/lib/utils"
import { BarChart3, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function AcademicRecordsPage() {
  const user = await getCurrentUser()

  const records = await prisma.academicRecord.findMany({
    take: 20,
    orderBy: [{ createdAt: "desc" }] as any,
    include: {
      student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } },
      class: { select: { name: true, code: true } },
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Academic Records</h1>
          <p className="text-muted-foreground">
            View and manage student academic transcripts and report cards. Welcome back,{" "}
            {user?.firstName || "Administrator"}.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" /> Academic Records
          </CardTitle>
          <CardDescription>Student grades and academic performance history.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="center">Year</TableHead>
                <TableHead className="center">Term</TableHead>
                <TableHead className="center">Percentage</TableHead>
                <TableHead className="center">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">
                    {r.student.studentId} — {r.student.user?.firstName} {r.student.user?.lastName}
                  </TableCell>
                  <TableCell className="center text-sm">{r.class?.code} — {r.class?.name}</TableCell>
                  <TableCell className="center text-sm">{r.academicYear}</TableCell>
                  <TableCell className="center text-sm">{r.term}</TableCell>
                  <TableCell className="center text-sm">{Number(r.percentage)}%</TableCell>
                  <TableCell className="center">
                    <Badge variant="secondary">{r.grade}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {records.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No academic records found.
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
