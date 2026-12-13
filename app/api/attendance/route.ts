import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { attendanceSchema } from "@/lib/validations"
import { z } from "zod"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId") || ""
    const date = searchParams.get("date") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "20")

    const where: any = {}
    if (classId) where.classId = classId
    if (date) where.date = { gte: new Date(date + "T00:00:00"), lte: new Date(date + "T23:59:59") }

    const [attendance, total] = await Promise.all([
      prisma.attendance.findMany({
        where,
        include: {
          student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } },
          class: { select: { name: true, code: true } },
        },
        orderBy: { date: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.attendance.count({ where }),
    ])

    return NextResponse.json({ attendance, total, page, limit })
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

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const body = await req.json()
    const validated = attendanceSchema.parse(body)

    const results = await Promise.all(
      validated.records.map((r) =>
        prisma.attendance.upsert({
          where: {
            studentId_classId_date: {
              studentId: r.studentId,
              classId: validated.classId,
              date: new Date(validated.date),
            },
          },
          update: { status: r.status, remarks: r.remarks || null },
          create: {
            studentId: r.studentId,
            classId: validated.classId,
            date: new Date(validated.date),
            status: r.status,
            remarks: r.remarks || null,
          },
        })
      )
    )

    return NextResponse.json({ attendance: results, count: results.length }, { status: 201 })
  } catch (error: any) {
    if (error.message === "Unauthenticated") {
      return NextResponse.json({ message: "Unauthenticated" }, { status: 401 })
    }
    if (error.message === "Forbidden") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 })
    }
    if (error.name === "ZodError") {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
