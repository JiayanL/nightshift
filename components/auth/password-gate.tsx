"use client"

import { useState, useSyncExternalStore, type ReactNode, type FormEvent } from "react"
import { Moon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const COOKIE_NAME = "nightshift-auth"
const CORRECT_PASSWORD = "cognition-take-home"

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`
}

function subscribe() {
  return () => {}
}

function getSnapshot(): boolean {
  return getCookie(COOKIE_NAME) === "1"
}

function getServerSnapshot(): boolean {
  return false
}

export function PasswordGate({ children }: { children: ReactNode }) {
  const cookieAuth = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState("")
  const [error, setError] = useState(false)

  const isAuthenticated = authenticated || cookieAuth

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (password === CORRECT_PASSWORD) {
      setCookie(COOKIE_NAME, "1", 7)
      setAuthenticated(true)
      setError(false)
    } else {
      setError(true)
    }
  }

  if (isAuthenticated) {
    return <>{children}</>
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
      <div className="w-full max-w-sm px-6">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15">
              <Moon className="h-5 w-5 text-accent" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-foreground">
              Nightshift
            </span>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-3">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError(false)
              }}
              autoFocus
              className={error ? "border-destructive" : ""}
            />
            {error && (
              <p className="text-xs text-destructive">Incorrect password</p>
            )}
            <Button type="submit" className="w-full">
              Enter
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
