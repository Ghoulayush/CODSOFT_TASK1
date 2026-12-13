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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function ClassesPage() {
  const { toast } = useToast()
  const [classes, setClasses] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [teachers, setTeachers] = useState<any[]>([])

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/teachers?limit=100", { cache: "no-store" })
      const data = await res.json()
      setTeachers(data.teachers || [])
    } catch {
      // ignore
    }
  }

  const fetchClasses = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, page: "1", limit: "20" })
      const res = await fetch(`/api/classes?${params}`, { cache: "no-store" })
      const data = await res.json()
      setClasses(data.classes || [])
      setTotal(data.total || 0)
    } catch {
      toast({ title: "Error", description: "Failed to load classes", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClasses()
  }, [search])

  async function createClass(formData: FormData) {
    const payload: any = {
      name: formData.get("name"),
      code: formData.get("code"),
      description: formData.get("description") || undefined,
      teacherId: formData.get("teacherId"),
      gradeLevel: formData.get("gradeLevel") || undefined,
      section: formData.get("section") || undefined,
      roomNumber: formData.get("roomNumber") || undefined,
      startDate: formData.get("startDate") || undefined,
      endDate: formData.get("endDate") || undefined,
      isActive: formData.get("isActive") === "true",
    }

    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not create class", variant: "destructive" })
        return
      }

      toast({ title: "Class created", description: `${data.class.code} added successfully` })
      setOpen(false)
      fetchClasses()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Classes</h1>
          <p className="text-muted-foreground">Manage classes, subjects, and teacher assignments.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Class
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by class name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon" onClick={() => fetchClasses()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Class Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="center">Teacher</TableHead>
              <TableHead className="center">Grade</TableHead>
              <TableHead className="center">Section</TableHead>
              <TableHead className="center">Room</TableHead>
              <TableHead className="center">Students</TableHead>
              <TableHead className="center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classes.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.code}</TableCell>
                <TableCell>{c.name}</TableCell>
                <TableCell className="center text-sm">{c.teacher?.user ? c.teacher.user.firstName + " " + c.teacher.user.lastName : "—"}</TableCell>
                <TableCell className="center text-sm">{c.gradeLevel || "—"}</TableCell>
                <TableCell className="center text-sm">{c.section || "—"}</TableCell>
                <TableCell className="center text-sm">{c.roomNumber || "—"}</TableCell>
                <TableCell className="center text-sm">{c._count.enrollments}</TableCell>
                <TableCell className="center">
                  <Badge variant={c.isActive ? "secondary" : "outline"}>
                    {c.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {classes.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No classes found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 py-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">{total} total classes</p>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Add Class
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Class</DialogTitle>
            <DialogDescription>Set up a new class and assign a teacher.</DialogDescription>
          </DialogHeader>
          <form action={createClass} className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class Name</Label>
                <Input name="name" placeholder="e.g. Mathematics 101" required />
              </div>
              <div className="space-y-2">
                <Label>Class Code</Label>
                <Input name="code" placeholder="e.g. MATH101" required />
              </div>
              <div className="space-y-2">
                <Label>Teacher</Label>
                <Select name="teacherId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.teacherId} — {t.user.firstName} {t.user.lastName} ({t.subject})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Grade Level</Label>
                <Select name="gradeLevel" defaultValue="Grade 10">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Grade 9", "Grade 10", "Grade 11", "Grade 12"].map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Section</Label>
                <Select name="section" defaultValue="A">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["A", "B", "C", "D"].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Room Number</Label>
                <Input name="roomNumber" placeholder="e.g. 101" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input name="description" placeholder="Class description" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Class</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
