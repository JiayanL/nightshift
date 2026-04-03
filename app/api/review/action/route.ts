import { NextResponse } from "next/server"
import {
  updateIssueStatus,
  addIssueComment,
  addIssueLabel,
} from "@/lib/linear"
import type { ReviewDecision } from "@/lib/types"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { issueId, action } = body as {
      issueId: string
      action: ReviewDecision
    }

    if (!issueId || !action) {
      return NextResponse.json(
        { error: "issueId and action are required" },
        { status: 400 }
      )
    }

    switch (action) {
      case "approve":
        await updateIssueStatus(issueId, "Approved")
        await addIssueComment(
          issueId,
          "Approved via Nightshift human review."
        )
        break

      case "reject":
        await updateIssueStatus(issueId, "Canceled")
        await addIssueComment(
          issueId,
          "Rejected via Nightshift human review."
        )
        break

      case "defer":
        await addIssueLabel(issueId, "deferred")
        await addIssueComment(
          issueId,
          "Deferred via Nightshift human review — will revisit later."
        )
        break

      default:
        return NextResponse.json(
          { error: `Invalid action: ${action as string}` },
          { status: 400 }
        )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    console.error("Review action failed:", message)
    return NextResponse.json(
      { error: `Action failed: ${message}` },
      { status: 500 }
    )
  }
}
