import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET)
const COOKIE_NAME = "edumanage_session"

const publicPaths = ["/login", "/register", "/api/auth", "/"]
const dashboardPrefixes = ["/admin", "/teacher", "/student"]

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow auth & public paths
  if (publicPaths.some((p) => pathname.startsWith(p)) || pathname === "/") {
    return NextResponse.next()
  }

  const isDashboard = dashboardPrefixes.some((p) => pathname.startsWith(p))

  if (isDashboard) {
    const token = req.cookies.get(COOKIE_NAME)?.value

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url))
    }

    try {
      await jwtVerify(token, JWT_SECRET, { clockTolerance: 30 })
      return NextResponse.next()
    } catch {
      return NextResponse.redirect(new URL("/login", req.url))
    }
  }

  return NextResponse.next()
}
