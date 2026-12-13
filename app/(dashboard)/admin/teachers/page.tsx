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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function TeachersPage() {
  const { toast } = useToast()
  const [teachers, setTeachers] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")

  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, page: "1", limit: "20" })
      const res = await fetch(`/api/teachers?${params}`, { cache: "no-store" })
      const data = await res.json()
      setTeachers(data.teachers || [])
      setTotal(data.total || 0)
    } catch {
      toast({ title: "Error", description: "Failed to load teachers", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeachers()
  }, [search])

  async function createTeacher(formData: FormData) {
    const payload: any = {
      teacherId: formData.get("teacherId"),
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone") || undefined,
      subject: formData.get("subject") || undefined,
      department: formData.get("department") || undefined,
      qualification: formData.get("qualification") || undefined,
      experience: formData.get("experience") || undefined,
      hireDate: formData.get("hireDate") || undefined,
      address: formData.get("address") || undefined,
      salary: formData.get("salary") || undefined,
      isActive: formData.get("isActive") === "true",
    }

    try {
      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not create teacher", variant: "destructive" })
        return
      }

      toast({ title: "Teacher created", description: `${data.teacher.teacherId} added successfully` })
      setOpen(false)
      fetchTeachers()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Teachers</h1>
          <p className="text-muted-foreground">Manage faculty and teaching staff.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Teacher
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, teacher ID, or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" size="icon" onClick={() => fetchTeachers()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Teacher ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="center">Subject</TableHead>
              <TableHead className="center">Department</TableHead>
              <TableHead className="center">Hire Date</TableHead>
              <TableHead className="center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.teacherId}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold">
                      {t.user?.firstName?.[0]}{t.user?.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium">{t.user?.firstName} {t.user?.lastName}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{t.user?.email}</TableCell>
                <TableCell className="center text-sm">{t.subject || "—"}</TableCell>
                <TableCell className="center text-sm">{t.department || "—"}</TableCell>
                <TableCell className="center text-sm">{formatDate(t.hireDate)}</TableCell>
                <TableCell className="center">
                  <Badge variant={t.isActive ? "secondary" : "outline"}>
                    {t.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {teachers.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No teachers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 py-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">{total} total teachers</p>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Add Teacher
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Teacher</DialogTitle>
            <DialogDescription>Enter the teacher's details below.</DialogDescription>
          </DialogHeader>
          <form action={createTeacher} className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Teacher ID</Label>
                <Input name="teacherId" placeholder="TCH-0001" required />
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
                <Input type="email" name="email" placeholder="teacher@school.edu" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input name="subject" placeholder="e.g. Mathematics" />
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Input name="department" placeholder="e.g. Science" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input name="phone" placeholder="+1 234 567 8900" />
              </div>
              <div className="space-y-2">
                <Label>Salary</Label>
                <Input name="salary" type="number" placeholder="0.00" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Qualification</Label>
              <Input name="qualification" placeholder="e.g. M.Sc. Education" />
            </div>
            <div className="space-y-2">
              <Label>Experience (years)</Label>
              <Input name="experience" type="number" placeholder="0" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Teacher</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
