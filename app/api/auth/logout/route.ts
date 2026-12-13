import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { deleteSession } from "@/lib/auth"

export async function POST() {
  await deleteSession()
  return NextResponse.json({ message: "Logged out successfully" })
}
