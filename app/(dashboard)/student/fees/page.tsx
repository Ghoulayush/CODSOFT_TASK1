import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { formatDate, formatCurrency } from "@/lib/utils"
import { CreditCard } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default async function StudentFeesPage() {
  const user = await getCurrentUser()

  const student = await prisma.student.findUnique({
    where: { userId: user?.id || "" },
    include: {
      fees: {
        orderBy: [{ issuedAt: "desc" }],
        include: { payments: true },
      },
      feePayments: {
        orderBy: [{ paymentDate: "desc" }],
        take: 10,
      },
    },
  })

  const totalPending = student?.fees
    .filter((f) => f.status === "PENDING" || f.status === "OVERDUE")
    .reduce((acc, f) => acc + Number(f.amount), 0) || 0

  const totalPaid = student?.feePayments.reduce((acc, p) => acc + Number(p.amount), 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Fees</h1>
          <p className="text-muted-foreground">
            View your fee invoices and payments. Welcome back, {user?.firstName || "Student"}.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700">
                <CreditCard className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Balance</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPending)}</p>
              </div>
              <div className="text-right">
                {totalPending > 0 ? (
                  <Badge variant="destructive">{formatCurrency(totalPending)}</Badge>
                ) : (
                  <Badge variant="secondary">Paid</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" /> Fee Invoices
          </CardTitle>
          <CardDescription>Your issued fee invoices.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead className="center">Amount</TableHead>
                <TableHead className="center">Due Date</TableHead>
                <TableHead className="center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {student?.fees.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.title}</TableCell>
                  <TableCell className="center text-sm font-medium">{formatCurrency(Number(f.amount))}</TableCell>
                  <TableCell className="center text-sm">{formatDate(f.dueDate)}</TableCell>
                  <TableCell className="center">
                    <Badge
                      variant={
                        f.status === "PAID"
                          ? "secondary"
                          : f.status === "OVERDUE"
                            ? "destructive"
                            : f.status === "PENDING"
                              ? "default"
                              : "default"
                      }
                    >
                      {f.status.charAt(0) + f.status.slice(1).toLowerCase()}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {student?.fees.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No fee invoices found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
          <CardDescription>Your latest fee payments.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {student?.feePayments.map((p) => (
              <div key={p.id} className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                <div>
                  <p className="font-medium">{p.method}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(p.paymentDate)}</p>
                </div>
                <p className="text-sm font-medium">{formatCurrency(Number(p.amount))}</p>
              </div>
            ))}
            {student?.feePayments.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No payments yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
