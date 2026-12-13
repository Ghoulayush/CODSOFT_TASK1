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
import { Search, RefreshCw, Calendar, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const STATUS_OPTIONS = [
  { value: "PRESENT", label: "Present", variant: "secondary" },
  { value: "ABSENT", label: "Absent", variant: "destructive" },
  { value: "LATE", label: "Late", variant: "outline" },
  { value: "EXCUSED", label: "Excused", variant: "default" },
]

export default function AttendancePage() {
  const { toast } = useToast()
  const [records, setRecords] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [classId, setClassId] = useState("")
  const [date, setDate] = useState("")
  const [classes, setClasses] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [statusMap, setStatusMap] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const res = await fetch("/api/classes?limit=100", { cache: "no-store" })
      const data = await res.json()
      setClasses(data.classes || [])
    } catch {
      // ignore
    }
  }

  const fetchAttendance = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (classId) params.set("classId", classId)
      if (date) params.set("date", date)
      params.set("page", "1")
      params.set("limit", "50")
      const res = await fetch(`/api/attendance?${params}`, { cache: "no-store" })
      const data = await res.json()
      setRecords(data.attendance || [])
      setTotal(data.total || 0)
      const map: Record<string, string> = {}
      data.attendance?.forEach((a: any) => {
        map[a.studentId] = a.status
      })
      setStatusMap(map)
    } catch {
      toast({ title: "Error", description: "Failed to load attendance", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (classId && date) fetchAttendance()
  }, [classId, date])

  const loadStudentsForClass = async () => {
    if (!classId) return
    try {
      const res = await fetch(`/api/enrollments?classId=${classId}`, { cache: "no-store" })
      if (!res.ok) return
      const data = await res.json()
      setStudents(data.enrollments || [])
      const map: Record<string, string> = {}
      data.enrollments?.forEach((e: any) => {
        map[e.studentId] = statusMap[e.studentId] || "PRESENT"
      })
      setStatusMap(map)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadStudentsForClass()
  }, [classId])

  async function markAttendance() {
    if (!classId || !date) {
      toast({ title: "Missing", description: "Please select a class and date", variant: "destructive" })
      return
    }

    const recordsPayload = students.map((s: any) => ({
      studentId: s.studentId,
      status: statusMap[s.studentId] || "PRESENT",
      remarks: undefined,
    }))

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, date, records: recordsPayload }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not mark attendance", variant: "destructive" })
        return
      }
      toast({ title: "Saved", description: `Attendance marked for ${data.count} students` })
      setOpen(false)
      fetchAttendance()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  if (!classId || !date) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Attendance</h1>
            <p className="text-muted-foreground">Mark and view daily attendance.</p>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
            <CardDescription>Select a class and date to begin marking attendance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={classId} onValueChange={setClassId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
              </div>
            </div>
            <Button onClick={() => setDate(selectedDate)} disabled={!classId || !selectedDate}>
              <Calendar className="h-4 w-4 mr-2" /> Load Students
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Attendance</h1>
          <p className="text-muted-foreground">Mark daily attendance for {classes.find((c) => c.id === classId)?.name}.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)} disabled={loading}>
            <Users className="h-4 w-4 mr-2" /> Mark Attendance
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-48" />
        <Button variant="outline" size="icon" onClick={() => fetchAttendance()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="center">Status</TableHead>
              <TableHead className="center">Remarks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length > 0 ? (
              records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.student?.studentId}</TableCell>
                  <TableCell>{r.student?.user?.firstName} {r.student?.user?.lastName}</TableCell>
                  <TableCell className="center">
                    <Badge
                      variant={
                        STATUS_OPTIONS.find((s) => s.value === r.status)
                          ?.variant as "default" | "destructive" | "secondary" | "outline"
                      }
                    >
                      {r.status.charAt(0) + r.status.slice(1).toLowerCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="center text-sm">{r.remarks || "—"}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  No attendance records for this date.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Mark Attendance
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Mark Attendance</DialogTitle>
            <DialogDescription>
              Set the attendance status for each student on {date}.
            </DialogDescription>
          </DialogHeader>
          <form action={markAttendance} className="space-y-4 p-4">
            <div className="overflow-x-auto border border-border rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left pb-3 font-medium text-muted-foreground">Student</th>
                    <th className="text-center pb-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.studentId} className="border-b last:border-0">
                      <td className="py-3">
                        <p className="font-medium">{s.studentId}</p>
                        <p className="text-xs text-muted-foreground">{s.user?.firstName} {s.user?.lastName}</p>
                      </td>
                      <td className="py-3 text-center">
                        <Select
                          value={statusMap[s.studentId] || "PRESENT"}
                          onValueChange={(v) => {
                            setStatusMap({ ...statusMap, [s.studentId]: v })
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={2} className="text-center text-muted-foreground py-8">
                        No students enrolled in this class.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                Save Attendance
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
