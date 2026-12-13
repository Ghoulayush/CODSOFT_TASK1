import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { classSchema } from "@/lib/validations"
import { z } from "zod"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "10")

    const where: any = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { code: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    }

    const [classes, total] = await Promise.all([
      prisma.class.findMany({
        where,
        include: {
          teacher: { select: { teacherId: true, user: { select: { firstName: true, lastName: true } } } },
          _count: { select: { enrollments: true } },
        },
        orderBy: [{ createdAt: "desc" }] as any,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.class.count({ where }),
    ])

    return NextResponse.json({ classes, total, page, limit })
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
    await requireRole(["ADMIN"])

    const body = await req.json()
    const validated = classSchema.parse(body)

    const existing = await prisma.class.findUnique({
      where: { code: validated.code },
    })
    if (existing) {
      return NextResponse.json({ message: "Class code already in use" }, { status: 409 })
    }

    const cls = await prisma.class.create({
      data: {
        name: validated.name,
        code: validated.code,
        description: validated.description || null,
        teacherId: validated.teacherId,
        gradeLevel: validated.gradeLevel || null,
        section: validated.section || null,
        roomNumber: validated.roomNumber || null,
        startDate: validated.startDate ? new Date(validated.startDate) : null,
        endDate: validated.endDate ? new Date(validated.endDate) : null,
        isActive: validated.isActive,
      },
      include: {
        teacher: { select: { teacherId: true, user: { select: { firstName: true, lastName: true } } } },
      },
    })

    return NextResponse.json({ class: cls }, { status: 201 })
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
