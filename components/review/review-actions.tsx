"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Check, X, Clock, Loader2 } from "lucide-react"
import type { ReviewDecision } from "@/lib/types"

interface ReviewActionsProps {
  issueId: string
  onAction?: (issueId: string, decision: ReviewDecision) => void
}

type ActionState = "idle" | "loading" | "done" | "error"

export function ReviewActions({ issueId, onAction }: ReviewActionsProps) {
  const [state, setState] = useState<ActionState>("idle")
  const [activeAction, setActiveAction] = useState<ReviewDecision | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleAction(decision: ReviewDecision) {
    setState("loading")
    setActiveAction(decision)
    setErrorMessage(null)

    try {
      const response = await fetch("/api/review/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueId, action: decision }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Action failed")
      }

      setState("done")
      onAction?.(issueId, decision)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Unknown error")
      setState("error")
    }
  }

  if (state === "done") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] text-green-600 dark:text-green-400">
        <Check className="h-3 w-3" />
        {activeAction === "approve" ? "Approved" : activeAction === "reject" ? "Rejected" : "Deferred"}
      </span>
    )
  }

  if (state === "error") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-[12px] text-destructive truncate max-w-[160px]">
          {errorMessage}
        </span>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setState("idle")}
          className="text-muted-foreground"
        >
          Retry
        </Button>
      </div>
    )
  }

  const isLoading = state === "loading"

  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="ghost"
        size="xs"
        className="h-6 gap-1 text-[11px] text-green-600 hover:text-green-700 hover:bg-green-500/10 dark:text-green-400 dark:hover:text-green-300"
        onClick={() => handleAction("approve")}
        disabled={isLoading}
      >
        {isLoading && activeAction === "approve" ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Check className="h-3 w-3" />
        )}
        Approve
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className="h-6 gap-1 text-[11px] text-red-600 hover:text-red-700 hover:bg-red-500/10 dark:text-red-400 dark:hover:text-red-300"
        onClick={() => handleAction("reject")}
        disabled={isLoading}
      >
        {isLoading && activeAction === "reject" ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <X className="h-3 w-3" />
        )}
        Reject
      </Button>
      <Button
        variant="ghost"
        size="xs"
        className="h-6 gap-1 text-[11px] text-muted-foreground hover:text-foreground"
        onClick={() => handleAction("defer")}
        disabled={isLoading}
      >
        {isLoading && activeAction === "defer" ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Clock className="h-3 w-3" />
        )}
        Defer
      </Button>
    </div>
  )
}
