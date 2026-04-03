"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  ClipboardList,
  Wrench,
  GitMerge,
  BarChart3,
  CalendarCheck,
  Play,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react"
import type { Playbook } from "@/lib/types"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "clipboard-list": ClipboardList,
  wrench: Wrench,
  "git-merge": GitMerge,
  "bar-chart-3": BarChart3,
  "calendar-check": CalendarCheck,
}

type TriggerState = "idle" | "loading" | "success" | "error"

export function PlaybookCard({ playbook }: { playbook: Playbook }) {
  const [state, setState] = useState<TriggerState>("idle")
  const [prompt, setPrompt] = useState("")
  const [sessionUrl, setSessionUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const Icon = iconMap[playbook.icon] ?? ClipboardList

  async function handleTrigger() {
    setState("loading")
    setErrorMessage(null)
    setSessionUrl(null)

    try {
      const response = await fetch("/api/devin/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playbook_id: playbook.id,
          prompt: prompt.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to trigger playbook")
      }

      setSessionUrl(data.url)
      setState("success")
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred"
      )
      setState("error")
    }
  }

  function handleReset() {
    setState("idle")
    setSessionUrl(null)
    setErrorMessage(null)
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15">
          <Icon className="h-4 w-4 text-accent" />
        </div>
        <div className="space-y-1 min-w-0">
          <CardTitle className="text-sm font-semibold leading-tight">
            {playbook.title}
          </CardTitle>
          <code className="text-[11px] font-mono text-muted-foreground">
            {playbook.macro}
          </code>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          {playbook.description}
        </p>

        {playbook.promptPlaceholder && (
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={playbook.promptPlaceholder}
            className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-[13px] text-foreground placeholder:text-muted-foreground/50 outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent/30"
          />
        )}
      </CardContent>

      <CardFooter className="gap-2">
        {state === "idle" && (
          <Button size="sm" onClick={handleTrigger} className="gap-1.5">
            <Play className="h-3 w-3" data-icon="inline-start" />
            Run Playbook
          </Button>
        )}

        {state === "loading" && (
          <Button size="sm" disabled className="gap-1.5">
            <Loader2 className="h-3 w-3 animate-spin" data-icon="inline-start" />
            Starting...
          </Button>
        )}

        {state === "success" && (
          <>
            <div className="flex items-center gap-1.5 text-[13px] text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Session started</span>
            </div>
            {sessionUrl && (
              <a
                href={sessionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-[12px] text-accent hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <Button
              size="xs"
              variant="ghost"
              onClick={handleReset}
              className="ml-auto text-muted-foreground"
            >
              Reset
            </Button>
          </>
        )}

        {state === "error" && (
          <>
            <div className="flex items-center gap-1.5 text-[13px] text-destructive">
              <AlertCircle className="h-3.5 w-3.5" />
              <span className="truncate">{errorMessage}</span>
            </div>
            <Button
              size="xs"
              variant="ghost"
              onClick={handleReset}
              className="ml-auto shrink-0 text-muted-foreground"
            >
              Retry
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  )
}
