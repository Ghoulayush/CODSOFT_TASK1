"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/components/ui/use-toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, RefreshCw } from "lucide-react"
import { formatDate, formatCurrency } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function FeesPage() {
  const { toast } = useToast()
  const [fees, setFees] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [students, setStudents] = useState<any[]>([])

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const res = await fetch("/api/students?limit=200", { cache: "no-store" })
      const data = await res.json()
      setStudents(data.students || [])
    } catch {
      // ignore
    }
  }

  const fetchFees = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, page: "1", limit: "20" })
      if (statusFilter) params.set("status", statusFilter)
      const res = await fetch(`/api/fees?${params}`, { cache: "no-store" })
      const data = await res.json()
      setFees(data.fees || [])
      setTotal(data.total || 0)
    } catch {
      toast({ title: "Error", description: "Failed to load fees", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFees()
  }, [search, statusFilter])

  async function createFee(formData: FormData) {
    const payload: any = {
      studentId: formData.get("studentId"),
      title: formData.get("title"),
      description: formData.get("description") || undefined,
      amount: formData.get("amount"),
      dueDate: formData.get("dueDate"),
      status: formData.get("status"),
    }

    try {
      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not create fee", variant: "destructive" })
        return
      }

      toast({ title: "Fee issued", description: `${data.fee.title} created` })
      setOpen(false)
      fetchFees()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  const STATUS_OPTIONS = ["PENDING", "PAID", "PARTIAL", "OVERDUE", "REFUNDED"]

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Fees</h1>
          <p className="text-muted-foreground">Manage fee invoices and payments.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Issue Fee
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by student or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter} defaultValue="" className="w-48">
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={() => fetchFees()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="center">Amount</TableHead>
              <TableHead className="center">Due Date</TableHead>
              <TableHead className="center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-medium">
                  {f.student?.studentId} — {f.student?.user?.firstName} {f.student?.user?.lastName}
                </TableCell>
                <TableCell>{f.title}</TableCell>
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
                            ? "outline"
                            : "default"
                    }
                  >
                    {f.status.charAt(0) + f.status.slice(1).toLowerCase()}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {fees.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No fees found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 py-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">{total} total fees</p>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Issue Fee
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Issue New Fee</DialogTitle>
            <DialogDescription>Create a fee invoice for a student.</DialogDescription>
          </DialogHeader>
          <form action={createFee} className="space-y-4 p-4">
            <div className="space-y-2">
              <Label>Student</Label>
              <Select name="studentId" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.studentId}>
                      {s.studentId} — {s.user.firstName} {s.user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input name="title" placeholder="e.g. Tuition Fee - Fall 2024" required />
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input name="amount" type="number" step="0.01" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input name="description" placeholder="Fee description" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input name="dueDate" type="date" required />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select name="status" defaultValue="PENDING">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Issue Fee</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
