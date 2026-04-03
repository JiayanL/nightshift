import { NextRequest, NextResponse } from "next/server"
import { AUTH_COOKIE_NAME, AUTH_TOKEN } from "@/lib/auth"

export function middleware(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME)
  const isAuthed = cookie?.value === AUTH_TOKEN

  if (isAuthed) {
    // Redirect authenticated users away from /login
    if (request.nextUrl.pathname === "/login") {
      return NextResponse.redirect(new URL("/", request.url))
    }
    return NextResponse.next()
  }

  // Allow /login page through for unauthenticated users
  if (request.nextUrl.pathname === "/login") {
    return NextResponse.next()
  }

  // Block unauthenticated API requests
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Redirect unauthenticated page requests to /login
  return NextResponse.redirect(new URL("/login", request.url))
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - api/auth (login endpoint)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|api/auth).*)",
  ],
}
