import { fetchWorkloadStats } from "@/lib/linear"
import { Header } from "@/components/layout/header"
import { WorkloadSummary } from "@/components/workload/workload-summary"
import { WorkloadHeatmap } from "@/components/workload/workload-heatmap"
import { PriorityBreakdown } from "@/components/workload/priority-breakdown"

export const dynamic = "force-dynamic"

export default async function WorkloadPage() {
  const stats = await fetchWorkloadStats()

  return (
    <>
      <Header
        title="Workload"
        description="Team workload distribution and capacity"
      />
      <div className="space-y-6">
        <WorkloadSummary stats={stats} />
        <WorkloadHeatmap assignees={stats.assignees} statuses={stats.statuses} />
        <PriorityBreakdown assignees={stats.assignees} />
      </div>
    </>
  )
}
