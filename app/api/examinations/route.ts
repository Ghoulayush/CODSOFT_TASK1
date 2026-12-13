import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { examSchema } from "@/lib/validations"
import { z } from "zod"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId") || ""
    const search = searchParams.get("search") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "10")

    const where: any = {
      ...(classId ? { classId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { subject: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    }

    const [exams, total] = await Promise.all([
      prisma.exam.findMany({
        where,
        include: { class: { select: { name: true, code: true } }, _count: { select: { results: true } } },
        orderBy: { examDate: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.exam.count({ where }),
    ])

    return NextResponse.json({ exams, total, page, limit })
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
    const validated = examSchema.parse(body)

    const exam = await prisma.exam.create({
      data: {
        title: validated.title,
        classId: validated.classId,
        subject: validated.subject,
        examType: validated.examType,
        maxMarks: validated.maxMarks,
        passingMarks: validated.passingMarks,
        examDate: new Date(validated.examDate),
        duration: validated.duration || null,
        description: validated.description || null,
        isPublished: validated.isPublished,
      },
      include: { class: { select: { name: true, code: true } } },
    })

    return NextResponse.json({ exam }, { status: 201 })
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
