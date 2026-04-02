"use client"

import { useRef, useEffect, useState, useCallback, useSyncExternalStore } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ProcessMiningStats } from "@/lib/types"

interface StateFlowDiagramProps {
  stats: ProcessMiningStats
}

// Node fill + stroke colours per state (light / dark friendly via oklch)
const STATE_STYLES: Record<string, { fill: string; stroke: string; text: string }> = {
  "Backlog":     { fill: "oklch(0.92 0.01 260)", stroke: "oklch(0.60 0.02 260)", text: "oklch(0.30 0.02 260)" },
  "Triaged":     { fill: "oklch(0.92 0.04 250)", stroke: "oklch(0.55 0.12 250)", text: "oklch(0.30 0.10 250)" },
  "Approved":    { fill: "oklch(0.92 0.05 270)", stroke: "oklch(0.50 0.15 270)", text: "oklch(0.30 0.12 270)" },
  "In Progress": { fill: "oklch(0.93 0.06  80)", stroke: "oklch(0.60 0.15  80)", text: "oklch(0.35 0.12  80)" },
  "PR Created":  { fill: "oklch(0.92 0.06  60)", stroke: "oklch(0.58 0.15  60)", text: "oklch(0.35 0.12  60)" },
  "In Review":   { fill: "oklch(0.92 0.05 310)", stroke: "oklch(0.55 0.14 310)", text: "oklch(0.32 0.12 310)" },
  "Merged":      { fill: "oklch(0.92 0.06 155)", stroke: "oklch(0.52 0.14 155)", text: "oklch(0.30 0.12 155)" },
  "Rejected":    { fill: "oklch(0.93 0.06  25)", stroke: "oklch(0.55 0.18  25)", text: "oklch(0.35 0.16  25)" },
}

const DARK_STATE_STYLES: Record<string, { fill: string; stroke: string; text: string }> = {
  "Backlog":     { fill: "oklch(0.25 0.01 260)", stroke: "oklch(0.50 0.02 260)", text: "oklch(0.85 0.02 260)" },
  "Triaged":     { fill: "oklch(0.25 0.04 250)", stroke: "oklch(0.50 0.12 250)", text: "oklch(0.85 0.08 250)" },
  "Approved":    { fill: "oklch(0.25 0.05 270)", stroke: "oklch(0.50 0.15 270)", text: "oklch(0.85 0.10 270)" },
  "In Progress": { fill: "oklch(0.27 0.05  80)", stroke: "oklch(0.55 0.14  80)", text: "oklch(0.88 0.08  80)" },
  "PR Created":  { fill: "oklch(0.27 0.05  60)", stroke: "oklch(0.55 0.14  60)", text: "oklch(0.88 0.08  60)" },
  "In Review":   { fill: "oklch(0.26 0.05 310)", stroke: "oklch(0.52 0.13 310)", text: "oklch(0.87 0.08 310)" },
  "Merged":      { fill: "oklch(0.26 0.06 155)", stroke: "oklch(0.50 0.14 155)", text: "oklch(0.87 0.08 155)" },
  "Rejected":    { fill: "oklch(0.27 0.06  25)", stroke: "oklch(0.52 0.17  25)", text: "oklch(0.88 0.10  25)" },
}

/*
 * Layout: nodes placed on a staggered grid spanning the full canvas width.
 *
 *   Row 0  (y=0.15):   Backlog ──────── Triaged ──────── Approved ──────── In Progress
 *   Row 1  (y=0.55):          PR Created ──────── In Review ──────── Merged
 *   Row 2  (y=0.88):                              Rejected (centred)
 *
 * x positions are fractions of canvas width; y positions are fractions of
 * canvas height. The actual pixel positions are computed from the measured
 * container width.
 */
interface NodeLayout { state: string; x: number; y: number }

const NODE_LAYOUT: NodeLayout[] = [
  { state: "Backlog",     x: 0.06, y: 0.15 },
  { state: "Triaged",     x: 0.30, y: 0.15 },
  { state: "Approved",    x: 0.54, y: 0.15 },
  { state: "In Progress", x: 0.82, y: 0.15 },
  { state: "PR Created",  x: 0.14, y: 0.52 },
  { state: "In Review",   x: 0.42, y: 0.52 },
  { state: "Merged",      x: 0.72, y: 0.52 },
  { state: "Rejected",    x: 0.50, y: 0.88 },
]

// Happy-path edges (sequential flow)
const HAPPY_EDGES: [string, string][] = [
  ["Backlog", "Triaged"],
  ["Triaged", "Approved"],
  ["Approved", "In Progress"],
  ["In Progress", "PR Created"],
  ["PR Created", "In Review"],
  ["In Review", "Merged"],
]

const NODE_W = 130
const NODE_H = 52
const CANVAS_H = 420
const ARROW_COLOR = "oklch(0.55 0.08 40)"
const ARROW_COLOR_DARK = "oklch(0.65 0.10 40)"
const REJECTED_ARROW = "oklch(0.55 0.18 25)"
const REJECTED_ARROW_DARK = "oklch(0.60 0.16 25)"

function useDarkMode() {
  const subscribe = useCallback((cb: () => void) => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", cb)
    return () => mq.removeEventListener("change", cb)
  }, [])
  const getSnapshot = () => window.matchMedia("(prefers-color-scheme: dark)").matches
  const getServerSnapshot = () => false
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/** Shorten a quadratic bezier path so the arrow ends before the target node. */
function shortenedCurvedPath(
  x1: number, y1: number,
  x2: number, y2: number,
  bend: number = 0.18,
  shrinkStart: number = 20,
  shrinkEnd: number = 20,
): { path: string; tipX: number; tipY: number; angle: number } {
  // Control point
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const cx = mx - dy * bend
  const cy = my + dx * bend

  // Parametric quadratic bezier at t
  const bx = (t: number) => (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2
  const by = (t: number) => (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2

  // Approximate arc length to find t values for shrink
  const steps = 100
  const lengths: number[] = [0]
  for (let i = 1; i <= steps; i++) {
    const t0 = (i - 1) / steps
    const t1 = i / steps
    const segLen = Math.hypot(bx(t1) - bx(t0), by(t1) - by(t0))
    lengths.push(lengths[i - 1] + segLen)
  }
  const totalLen = lengths[steps]
  const targetStart = shrinkStart
  const targetEnd = totalLen - shrinkEnd

  let tStart = 0
  let tEnd = 1
  for (let i = 1; i <= steps; i++) {
    if (lengths[i] >= targetStart && tStart === 0) tStart = i / steps
    if (lengths[i] >= targetEnd && tEnd === 1) tEnd = i / steps
  }

  // Recompute control for sub-curve (approximate with same curvature)
  const sx = bx(tStart)
  const sy = by(tStart)
  const ex = bx(tEnd)
  const ey = by(tEnd)

  // Tangent at tEnd for arrowhead angle
  const tangentX = 2 * (1 - tEnd) * (cx - x1) + 2 * tEnd * (x2 - cx)
  const tangentY = 2 * (1 - tEnd) * (cy - y1) + 2 * tEnd * (y2 - cy)
  const angle = Math.atan2(tangentY, tangentX)

  // Mid-point for new control
  const msx = (sx + ex) / 2
  const msy = (sy + ey) / 2
  const mdx = ex - sx
  const mdy = ey - sy
  const ncx = msx - mdy * bend * 0.6
  const ncy = msy + mdx * bend * 0.6

  return {
    path: `M ${sx} ${sy} Q ${ncx} ${ncy} ${ex} ${ey}`,
    tipX: ex,
    tipY: ey,
    angle,
  }
}

export function StateFlowDiagram({ stats }: StateFlowDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [canvasW, setCanvasW] = useState(800)
  const isDark = useDarkMode()

  const measure = useCallback(() => {
    if (containerRef.current) setCanvasW(containerRef.current.offsetWidth)
  }, [])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [measure])

  // Resolve pixel positions
  const nodePos = NODE_LAYOUT.map((n) => ({
    state: n.state,
    cx: n.x * canvasW,
    cy: n.y * CANVAS_H,
  }))
  const posMap = Object.fromEntries(nodePos.map((n) => [n.state, n]))

  // Collect all edges that have transitions
  const edges: { from: string; to: string; count: number; isHappy: boolean; isRejected: boolean }[] = []

  // Happy path
  for (const [from, to] of HAPPY_EDGES) {
    const count = stats.transitionCounts[`${from}→${to}`] ?? 0
    edges.push({ from, to, count, isHappy: true, isRejected: false })
  }

  // Rejection edges
  const allStates = NODE_LAYOUT.map((n) => n.state).filter((s) => s !== "Rejected")
  for (const from of allStates) {
    const count = stats.transitionCounts[`${from}→Rejected`] ?? 0
    if (count > 0) {
      edges.push({ from, to: "Rejected", count, isHappy: false, isRejected: true })
    }
  }

  // Non-happy, non-rejection edges
  for (const [key, count] of Object.entries(stats.transitionCounts)) {
    const [from, to] = key.split("→")
    const alreadyAdded = edges.some((e) => e.from === from && e.to === to)
    if (!alreadyAdded && count > 0) {
      edges.push({ from, to, count, isHappy: false, isRejected: false })
    }
  }

  const maxCount = Math.max(1, ...edges.map((e) => e.count))

  const styles = isDark ? DARK_STATE_STYLES : STATE_STYLES
  const arrowBase = isDark ? ARROW_COLOR_DARK : ARROW_COLOR
  const rejArrow = isDark ? REJECTED_ARROW_DARK : REJECTED_ARROW

  // Count issues in each state
  const stateIssueCounts: Record<string, number> = {}
  for (const issue of stats.issues) {
    const s = issue.currentState
    stateIssueCounts[s] = (stateIssueCounts[s] ?? 0) + 1
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[13px] font-medium text-muted-foreground">
          State Machine Flow
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div ref={containerRef} className="relative w-full" style={{ height: CANVAS_H }}>
          {/* SVG layer for edges */}
          <svg
            className="absolute inset-0 pointer-events-none"
            width={canvasW}
            height={CANVAS_H}
            viewBox={`0 0 ${canvasW} ${CANVAS_H}`}
          >
            <defs>
              {/* Animated dash for flow indication */}
              <style>{`
                @keyframes dashFlow {
                  to { stroke-dashoffset: -20; }
                }
              `}</style>
            </defs>

            {edges.map((edge) => {
              const fromNode = posMap[edge.from]
              const toNode = posMap[edge.to]
              if (!fromNode || !toNode) return null

              const thickness = Math.max(1.5, (edge.count / maxCount) * 4)
              const bendAmount = edge.isRejected ? 0.12 : edge.isHappy ? 0.10 : 0.22
              const color = edge.isRejected ? rejArrow : arrowBase

              const { path, tipX, tipY, angle } = shortenedCurvedPath(
                fromNode.cx, fromNode.cy,
                toNode.cx, toNode.cy,
                bendAmount,
                NODE_W / 2 + 4,
                NODE_W / 2 + 4,
              )

              const arrowLen = 8
              const a1x = tipX - arrowLen * Math.cos(angle - 0.4)
              const a1y = tipY - arrowLen * Math.sin(angle - 0.4)
              const a2x = tipX - arrowLen * Math.cos(angle + 0.4)
              const a2y = tipY - arrowLen * Math.sin(angle + 0.4)

              const edgeKey = `${edge.from}-${edge.to}`

              return (
                <g key={edgeKey}>
                  {/* Background path */}
                  <path
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth={thickness}
                    strokeOpacity={0.35}
                    strokeLinecap="round"
                  />
                  {/* Animated dashed overlay */}
                  <path
                    d={path}
                    fill="none"
                    stroke={color}
                    strokeWidth={thickness}
                    strokeOpacity={0.8}
                    strokeLinecap="round"
                    strokeDasharray="6 14"
                    style={{ animation: "dashFlow 1.2s linear infinite" }}
                  />
                  {/* Arrowhead */}
                  <polygon
                    points={`${tipX},${tipY} ${a1x},${a1y} ${a2x},${a2y}`}
                    fill={color}
                    fillOpacity={0.9}
                  />
                  {/* Count label at midpoint */}
                  {edge.count > 0 && (
                    <text
                      x={(fromNode.cx + toNode.cx) / 2 + (edge.isRejected ? 12 : 0)}
                      y={(fromNode.cy + toNode.cy) / 2 - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="var(--font-mono, monospace)"
                      fill={color}
                      fillOpacity={0.9}
                    >
                      {edge.count}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          {/* HTML node layer */}
          {nodePos.map((node) => {
            const s = styles[node.state] ?? styles["Backlog"]
            const issueCount = stateIssueCounts[node.state] ?? 0
            const avgDays = stats.avgTimeInState[node.state] ?? 0

            return (
              <div
                key={node.state}
                className="absolute flex items-center gap-1.5 rounded-lg border px-3 py-1.5 shadow-sm select-none"
                style={{
                  left: node.cx - NODE_W / 2,
                  top: node.cy - NODE_H / 2,
                  width: NODE_W,
                  height: NODE_H,
                  backgroundColor: s.fill,
                  borderColor: s.stroke,
                  color: s.text,
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate">{node.state}</div>
                  <div className="text-[10px] opacity-70">avg {avgDays}d</div>
                </div>
                <span
                  className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-mono font-bold"
                  style={{
                    backgroundColor: s.stroke,
                    color: s.fill,
                  }}
                >
                  {issueCount}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
