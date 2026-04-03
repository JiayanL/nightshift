"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ListTodo, AlertTriangle, Eye, Activity, Users, Zap, Moon, PanelLeftClose, PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSidebar } from "./sidebar-context"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/issues", label: "Issues", icon: ListTodo },
  { href: "/stale", label: "Stale", icon: AlertTriangle },
  { href: "/review", label: "Review", icon: Eye },
  { href: "/velocity", label: "Velocity", icon: Activity },
  { href: "/workload", label: "Workload", icon: Users },
  { href: "/playbooks", label: "Playbooks", icon: Zap },
]

export function Sidebar() {
  const pathname = usePathname()
  const { collapsed, toggle } = useSidebar()

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200 shadow-[2px_0_6px_rgba(0,0,0,0.06)] dark:shadow-[2px_0_8px_rgba(0,0,0,0.15)]",
        collapsed ? "w-16" : "w-56"
      )}
    >
      <div className="flex h-12 items-center gap-2 px-4">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent/15">
          <Moon className="h-4 w-4 text-accent" />
        </div>
        {!collapsed && (
          <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            Nightshift
          </span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-2 pt-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const linkContent = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                isActive
                  ? "text-sidebar-foreground bg-sidebar-accent"
                  : "text-sidebar-foreground/50 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] rounded-full bg-accent" />
              )}
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )

          if (collapsed) {
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger render={linkContent} />
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            )
          }

          return linkContent
        })}
      </nav>

      <div className="p-2">
        <Button
          variant="ghost"
          size="icon"
          className="w-full h-8 text-sidebar-foreground/30 hover:text-sidebar-foreground/60 hover:bg-sidebar-accent"
          onClick={toggle}
        >
          {collapsed ? (
            <PanelLeft className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>
    </aside>
  )
}
