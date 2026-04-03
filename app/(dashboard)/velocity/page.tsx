import { fetchVelocityStats, fetchProcessMiningStats } from "@/lib/linear"
import { Header } from "@/components/layout/header"
import { VelocitySummary } from "@/components/velocity/velocity-summary"
import { ThroughputChart } from "@/components/velocity/throughput-chart"
import { CycleDistributionChart } from "@/components/velocity/cycle-distribution-chart"
import { CompletedTable } from "@/components/velocity/completed-table"
import { VelocityTabs } from "@/components/velocity/velocity-tabs"
import { StateFlowDiagram } from "@/components/velocity/state-flow-diagram"
import { TimeInStateSummary } from "@/components/velocity/time-in-state-summary"
import { ProcessMiningTable } from "@/components/velocity/process-mining-table"

export const dynamic = "force-dynamic"

export default async function VelocityPage() {
  const [stats, processMiningStats] = await Promise.all([
    fetchVelocityStats(),
    fetchProcessMiningStats(),
  ])

  return (
    <>
      <Header
        title="Velocity"
        description="Cycle time analytics and completion forecasting"
      />
      <VelocityTabs
        velocityContent={
          <div className="space-y-6">
            <VelocitySummary stats={stats} />
            <div className="grid gap-6 lg:grid-cols-2">
              <ThroughputChart data={stats.weeklyThroughput} />
              <CycleDistributionChart completedIssues={stats.completedIssues} />
            </div>
            <CompletedTable completedIssues={stats.completedIssues} />
          </div>
        }
        processMiningContent={
          <div className="space-y-6">
            <StateFlowDiagram stats={processMiningStats} />
            <TimeInStateSummary stats={processMiningStats} />
            <ProcessMiningTable issues={processMiningStats.issues} />
          </div>
        }
      />
    </>
  )
}
