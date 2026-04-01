"use client"

import { useSidebar } from "./sidebar-context"
import { cn } from "@/lib/utils"

export function Shell({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()

  return (
    <main
      className={cn(
        "flex-1 min-h-screen transition-all duration-200 bg-background",
        collapsed ? "pl-16" : "pl-56"
      )}
    >
      <div className="mx-auto max-w-[1400px] px-6 py-6 animate-in">{children}</div>
    </main>
  )
}
