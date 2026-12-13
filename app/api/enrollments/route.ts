import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId") || ""
    const studentId = searchParams.get("studentId") || ""

    const where: any = { isActive: true }
    if (classId) where.classId = classId
    if (studentId) where.studentId = studentId

    const enrollments = await prisma.enrollment.findMany({
      where,
      include: {
        student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } },
        class: { select: { name: true, code: true } },
      },
      orderBy: { enrolledAt: "desc" },
    })

    return NextResponse.json({ enrollments })
  } catch (error: any) {
    if (error.message === "Unauthenticated") {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }
    if (error.message === "Forbidden") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
