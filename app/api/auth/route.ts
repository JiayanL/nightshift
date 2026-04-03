import { NextRequest, NextResponse } from "next/server"
import { AUTH_COOKIE_NAME, AUTH_TOKEN } from "@/lib/auth"

const CORRECT_PASSWORD = "cognition-take-home"

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME)
  const authenticated = cookie?.value === AUTH_TOKEN
  return NextResponse.json({ authenticated })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { password } = body as { password: string }

  if (password === CORRECT_PASSWORD) {
    const response = NextResponse.json({ success: true })
    response.cookies.set(AUTH_COOKIE_NAME, AUTH_TOKEN, {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
    })
    return response
  }

  return NextResponse.json({ success: false }, { status: 401 })
}
