import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { feeSchema, feePaymentSchema } from "@/lib/validations"
import { z } from "zod"

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "TEACHER"])

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get("studentId") || ""
    const status = searchParams.get("status") || ""
    const search = searchParams.get("search") || ""
    const page = Number(searchParams.get("page") || "1")
    const limit = Number(searchParams.get("limit") || "10")

    const where: any = {
      ...(studentId ? { studentId } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { student: { studentId: { contains: search, mode: "insensitive" } } },
              { student: { user: { firstName: { contains: search, mode: "insensitive" } } } },
              { student: { user: { lastName: { contains: search, mode: "insensitive" } } } },
            ],
          }
        : {}),
    }

    const [fees, total] = await Promise.all([
      prisma.fee.findMany({
        where,
        include: {
          student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } },
          _count: { select: { payments: true } },
        },
        orderBy: { issuedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.fee.count({ where }),
    ])

    return NextResponse.json({ fees, total, page, limit })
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
    const validated = feeSchema.parse(body)

    const fee = await prisma.fee.create({
      data: {
        studentId: validated.studentId,
        title: validated.title,
        description: validated.description || null,
        amount: validated.amount,
        dueDate: new Date(validated.dueDate),
        status: validated.status,
      },
      include: { student: { select: { studentId: true, user: { select: { firstName: true, lastName: true } } } } },
    })

    return NextResponse.json({ fee }, { status: 201 })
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
