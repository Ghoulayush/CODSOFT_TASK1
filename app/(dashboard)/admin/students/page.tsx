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
import { formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function StudentsPage() {
  const { toast } = useToast()
  const [students, setStudents] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [gradeLevel, setGradeLevel] = useState("")
  const [section, setSection] = useState("")

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search,
        gradeLevel,
        section,
        page: "1",
        limit: "20",
      })
      const res = await fetch(`/api/students?${params}`, { cache: "no-store" })
      const data = await res.json()
      setStudents(data.students || [])
      setTotal(data.total || 0)
    } catch {
      toast({ title: "Error", description: "Failed to load students", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [search, gradeLevel, section])

  async function createStudent(formData: FormData) {
    const payload: any = {
      studentId: formData.get("studentId"),
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone") || undefined,
      dateOfBirth: formData.get("dateOfBirth") || undefined,
      gender: formData.get("gender") || undefined,
      address: formData.get("address") || undefined,
      city: formData.get("city") || undefined,
      state: formData.get("state") || undefined,
      postalCode: formData.get("postalCode") || undefined,
      country: formData.get("country") || undefined,
      parentName: formData.get("parentName") || undefined,
      parentPhone: formData.get("parentPhone") || undefined,
      parentEmail: formData.get("parentEmail") || undefined,
      gradeLevel: formData.get("gradeLevel") || undefined,
      section: formData.get("section") || undefined,
      rollNumber: formData.get("rollNumber") || undefined,
      isActive: formData.get("isActive") === "true",
    }

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not create student", variant: "destructive" })
        return
      }

      toast({ title: "Student created", description: `${data.student.studentId} added successfully` })
      setOpen(false)
      fetchStudents()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-muted-foreground">Manage student enrollment and records.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Student
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={gradeLevel}
          onValueChange={setGradeLevel}
          defaultValue=""
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Grade level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All grades</SelectItem>
            {["Grade 9", "Grade 10", "Grade 11", "Grade 12"].map((g) => (
              <SelectItem key={g} value={g}>{g}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={section} onValueChange={setSection} defaultValue="" className="w-32">
          <SelectTrigger>
            <SelectValue placeholder="Section" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All sections</SelectItem>
            {["A", "B", "C", "D"].map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={() => fetchStudents()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="center">Grade</TableHead>
              <TableHead className="center">Section</TableHead>
              <TableHead className="center">Joined</TableHead>
              <TableHead className="center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.studentId}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                      {s.user?.firstName?.[0]}{s.user?.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium">{s.user?.firstName} {s.user?.lastName}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{s.user?.email}</TableCell>
                <TableCell className="center text-sm">{s.gradeLevel || "—"}</TableCell>
                <TableCell className="center text-sm">{s.section || "—"}</TableCell>
                <TableCell className="center text-sm">{formatDate(s.admissionDate)}</TableCell>
                <TableCell className="center">
                  <Badge variant={s.isActive ? "secondary" : "outline"}>
                    {s.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {students.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 py-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">{total} total students</p>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Add Student
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>Enter the student's details below.</DialogDescription>
          </DialogHeader>
          <form action={createStudent} className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Student ID</Label>
                <Input name="studentId" placeholder="STU-0001" required />
              </div>
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input name="firstName" required />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input name="lastName" required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" name="email" placeholder="student@school.edu" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Grade Level</Label>
                <Select name="gradeLevel" defaultValue="Grade 10">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Grade 9">Grade 9</SelectItem>
                    <SelectItem value="Grade 10">Grade 10</SelectItem>
                    <SelectItem value="Grade 11">Grade 11</SelectItem>
                    <SelectItem value="Grade 12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Section</Label>
                <Select name="section" defaultValue="A">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Section A</SelectItem>
                    <SelectItem value="B">Section B</SelectItem>
                    <SelectItem value="C">Section C</SelectItem>
                    <SelectItem value="D">Section D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Parent/Guardian Name</Label>
              <Input name="parentName" placeholder="Parent full name" />
            </div>
            <div className="space-y-2">
              <Label>Parent Phone</Label>
              <Input name="parentPhone" placeholder="+1 234 567 8900" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Student</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
