import { fetchVelocityStats } from "@/lib/linear"
import { Header } from "@/components/layout/header"
import { VelocitySummary } from "@/components/velocity/velocity-summary"
import { ThroughputChart } from "@/components/velocity/throughput-chart"
import { CycleDistributionChart } from "@/components/velocity/cycle-distribution-chart"
import { CompletedTable } from "@/components/velocity/completed-table"

export const dynamic = "force-dynamic"

export default async function VelocityPage() {
  const stats = await fetchVelocityStats()

  return (
    <>
      <Header
        title="Velocity"
        description="Cycle time analytics and completion forecasting"
      />
      <div className="space-y-6">
        <VelocitySummary stats={stats} />
        <div className="grid gap-6 lg:grid-cols-2">
          <ThroughputChart data={stats.weeklyThroughput} />
          <CycleDistributionChart completedIssues={stats.completedIssues} />
        </div>
        <CompletedTable completedIssues={stats.completedIssues} />
      </div>
    </>
  )
}
