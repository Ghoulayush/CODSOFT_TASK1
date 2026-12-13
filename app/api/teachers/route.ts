import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { teacherSchema } from "@/lib/validations"
import { z } from "zod"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"])

    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "10")

    const where: any = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { teacherId: { contains: search, mode: "insensitive" } },
              { user: { firstName: { contains: search, mode: "insensitive" } } },
              { user: { lastName: { contains: search, mode: "insensitive" } } },
              { user: { email: { contains: search, mode: "insensitive" } } },
              { subject: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    }

    const [teachers, total] = await Promise.all([
      prisma.teacher.findMany({
        where,
        include: { user: { select: { email: true, firstName: true, lastName: true } } },
        orderBy: [{ createdAt: "desc" }] as any,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.teacher.count({ where }),
    ])

    return NextResponse.json({ teachers, total, page, limit })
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
    const validated = teacherSchema.parse(body)

    const existingEmail = await prisma.user.findUnique({
      where: { email: validated.email },
    })
    if (existingEmail) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 })
    }

    const existingTeacherId = await prisma.teacher.findUnique({
      where: { teacherId: validated.teacherId },
    })
    if (existingTeacherId) {
      return NextResponse.json({ message: "Teacher ID already in use" }, { status: 409 })
    }

    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash: "$2b$12$placeholder",
        firstName: validated.firstName,
        lastName: validated.lastName,
        role: "TEACHER",
      },
    })

    const teacher = await prisma.teacher.create({
      data: {
        userId: user.id,
        teacherId: validated.teacherId,
        employeeId: validated.employeeId || null,
        subject: validated.subject || null,
        department: validated.department || null,
        qualification: validated.qualification || null,
        experience: validated.experience ? Number(validated.experience) : null,
        hireDate: validated.hireDate ? new Date(validated.hireDate) : new Date(),
        phone: validated.phone || null,
        address: validated.address || null,
        salary: validated.salary || null,
        isActive: validated.isActive,
      },
      include: { user: true },
    })

    return NextResponse.json({ teacher }, { status: 201 })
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
