import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { studentSchema } from "@/lib/validations"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search") || ""
    const gradeLevel = searchParams.get("gradeLevel") || ""
    const section = searchParams.get("section") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "10")

    const where: any = {
      isActive: true,
      ...(search
        ? {
            OR: [
              { studentId: { contains: search, mode: "insensitive" } },
              { user: { firstName: { contains: search, mode: "insensitive" } } },
              { user: { lastName: { contains: search, mode: "insensitive" } } },
              { user: { email: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(gradeLevel ? { gradeLevel } : {}),
      ...(section ? { section } : {}),
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: { user: { select: { email: true, firstName: true, lastName: true, avatar: true } } },
        orderBy: [{ admissionDate: "desc" }] as any,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.student.count({ where }),
    ])

    return NextResponse.json({ students, total, page, limit })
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
    const validated = studentSchema.parse(body)

    const existingEmail = await prisma.user.findUnique({
      where: { email: validated.email },
    })
    if (existingEmail) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 })
    }

    const existingStudentId = await prisma.student.findUnique({
      where: { studentId: validated.studentId },
    })
    if (existingStudentId) {
      return NextResponse.json({ message: "Student ID already in use" }, { status: 409 })
    }

    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash: "$2b$12$placeholder", // set via reset; student logs in via admin-set password
        firstName: validated.firstName,
        lastName: validated.lastName,
        role: "STUDENT",
      },
    })

    const student = await prisma.student.create({
      data: {
        userId: user.id,
        studentId: validated.studentId,
        dateOfBirth: validated.dateOfBirth ? new Date(validated.dateOfBirth) : null,
        gender: validated.gender || null,
        address: validated.address || null,
        city: validated.city || null,
        state: validated.state || null,
        postalCode: validated.postalCode || null,
        country: validated.country || null,
        parentName: validated.parentName || null,
        parentPhone: validated.parentPhone || null,
        parentEmail: validated.parentEmail || null,
        gradeLevel: validated.gradeLevel || null,
        section: validated.section || null,
        rollNumber: validated.rollNumber || null,
        isActive: validated.isActive,
      },
      include: { user: true },
    })

    return NextResponse.json({ student }, { status: 201 })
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
