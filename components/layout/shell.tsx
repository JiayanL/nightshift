"use client"

import { useSidebar } from "./sidebar-context"
import { cn } from "@/lib/utils"

export function Shell({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()

  return (
    <main
      className={cn(
        "flex-1 min-h-screen transition-all duration-200",
        collapsed ? "pl-16" : "pl-56"
      )}
    >
      <div className="px-6 py-5 animate-in">{children}</div>
    </main>
  )
}
