import { NextRequest, NextResponse } from "next/server"
import { createHash } from "crypto"

const CORRECT_PASSWORD = "cognition-take-home"
const AUTH_TOKEN = createHash("sha256")
  .update("nightshift-auth-secret")
  .digest("hex")
  .slice(0, 32)

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { password } = body as { password: string }

  if (password === CORRECT_PASSWORD) {
    const response = NextResponse.json({ success: true })
    response.cookies.set("nightshift-auth", AUTH_TOKEN, {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: false,
    })
    return response
  }

  return NextResponse.json({ success: false }, { status: 401 })
}
