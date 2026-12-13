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

export default function ExaminationsPage() {
  const { toast } = useToast()
  const [exams, setExams] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [classId, setClassId] = useState("")
  const [classes, setClasses] = useState<any[]>([])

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

  const fetchExams = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ search, page: "1", limit: "20" })
      if (classId) params.set("classId", classId)
      const res = await fetch(`/api/examinations?${params}`, { cache: "no-store" })
      const data = await res.json()
      setExams(data.exams || [])
      setTotal(data.total || 0)
    } catch {
      toast({ title: "Error", description: "Failed to load examinations", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExams()
  }, [search, classId])

  async function createExam(formData: FormData) {
    const payload: any = {
      title: formData.get("title"),
      classId: formData.get("classId"),
      subject: formData.get("subject"),
      examType: formData.get("examType"),
      maxMarks: Number(formData.get("maxMarks") || 100),
      passingMarks: Number(formData.get("passingMarks") || 40),
      examDate: formData.get("examDate"),
      duration: formData.get("duration") || undefined,
      description: formData.get("description") || undefined,
      isPublished: formData.get("isPublished") === "true",
    }

    try {
      const res = await fetch("/api/examinations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Failed", description: data.message || "Could not create exam", variant: "destructive" })
        return
      }

      toast({ title: "Exam created", description: `${data.exam.title} added successfully` })
      setOpen(false)
      fetchExams()
    } catch {
      toast({ title: "Error", description: "Something went wrong", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Examinations</h1>
          <p className="text-muted-foreground">Create exams and manage results.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Exam
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={classId} onValueChange={setClassId} defaultValue="" className="w-48">
          <SelectTrigger>
            <SelectValue placeholder="Filter by class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.code} — {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={() => fetchExams()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead className="center">Class</TableHead>
              <TableHead className="center">Subject</TableHead>
              <TableHead className="center">Type</TableHead>
              <TableHead className="center">Date</TableHead>
              <TableHead className="center">Max Marks</TableHead>
              <TableHead className="center">Results</TableHead>
              <TableHead className="center">Published</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exams.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">{e.title}</TableCell>
                <TableCell className="center text-sm">{e.class?.code} — {e.class?.name}</TableCell>
                <TableCell className="center text-sm">{e.subject}</TableCell>
                <TableCell className="center text-sm">{e.examType}</TableCell>
                <TableCell className="center text-sm">{formatDate(e.examDate)}</TableCell>
                <TableCell className="center text-sm">{e.maxMarks}</TableCell>
                <TableCell className="center text-sm">{e._count.results}</TableCell>
                <TableCell className="center">
                  <Badge variant={e.isPublished ? "secondary" : "outline"}>
                    {e.isPublished ? "Yes" : "No"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {exams.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No examinations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 py-3 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">{total} total examinations</p>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Add Exam
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Examination</DialogTitle>
            <DialogDescription>Create an exam for a class.</DialogDescription>
          </DialogHeader>
          <form action={createExam} className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input name="title" placeholder="e.g. Midterm Exam" required />
              </div>
              <div className="space-y-2">
                <Label>Class</Label>
                <Select name="classId" required>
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
                <Label>Subject</Label>
                <Input name="subject" placeholder="e.g. Mathematics" required />
              </div>
              <div className="space-y-2">
                <Label>Exam Type</Label>
                <Select name="examType" defaultValue="MIDTERM">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["MIDTERM", "FINAL", "QUIZ", "ASSIGNMENT"].map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Max Marks</Label>
                <Input name="maxMarks" type="number" defaultValue="100" required />
              </div>
              <div className="space-y-2">
                <Label>Passing Marks</Label>
                <Input name="passingMarks" type="number" defaultValue="40" required />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input name="examDate" type="date" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <Input name="duration" type="number" placeholder="e.g. 90" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input name="description" placeholder="Exam description" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Exam</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
