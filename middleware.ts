import { NextRequest, NextResponse } from "next/server"
import { AUTH_COOKIE_NAME, AUTH_TOKEN } from "@/lib/auth"

export function middleware(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME)
  const isAuthed = cookie?.value === AUTH_TOKEN

  // Block API routes (except /api/auth) for unauthenticated users
  if (request.nextUrl.pathname.startsWith("/api/") && !isAuthed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.next()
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
