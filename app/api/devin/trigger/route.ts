import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const apiKey = process.env.DEVIN_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "DEVIN_API_KEY is not configured" },
      { status: 500 }
    )
  }

  const body = await request.json()
  const { playbook_id, prompt } = body as {
    playbook_id: string
    prompt?: string
  }

  if (!playbook_id) {
    return NextResponse.json(
      { error: "playbook_id is required" },
      { status: 400 }
    )
  }

  try {
    const response = await fetch("https://api.devin.ai/v1/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt || `Run the playbook.`,
        playbook_id,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { error: `Devin API error: ${errorText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json({
      session_id: data.session_id,
      url: data.url,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      { error: `Failed to trigger playbook: ${message}` },
      { status: 500 }
    )
  }
}
