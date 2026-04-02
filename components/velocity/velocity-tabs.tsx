"use client"

import { useState, type ReactNode } from "react"

interface VelocityTabsProps {
  velocityContent: ReactNode
  processMiningContent: ReactNode
}

const TABS = [
  { id: "velocity", label: "Velocity" },
  { id: "process-mining", label: "Process Mining" },
] as const

type TabId = (typeof TABS)[number]["id"]

export function VelocityTabs({ velocityContent, processMiningContent }: VelocityTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("velocity")

  return (
    <div className="space-y-6">
      <div className="flex gap-1 border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              activeTab === tab.id
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground/80"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
            )}
          </button>
        ))}
      </div>

      {activeTab === "velocity" && velocityContent}
      {activeTab === "process-mining" && processMiningContent}
    </div>
  )
}
