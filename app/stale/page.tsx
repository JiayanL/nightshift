import { fetchStaleIssueStats } from "@/lib/linear";
import { Header } from "@/components/layout/header";
import { BottleneckBanner } from "@/components/stale/bottleneck-banner";
import { StaleSummary } from "@/components/stale/stale-summary";
import { StaleTable } from "@/components/stale/stale-table";

export const dynamic = "force-dynamic";

export default async function StalePage() {
  const stats = await fetchStaleIssueStats();

  return (
    <>
      <Header
        title="Stale Issues"
        description="Issues stuck beyond their status thresholds"
      />
      <div className="space-y-6">
        <BottleneckBanner bottlenecks={stats.bottlenecks} />
        <StaleSummary stats={stats} />
        <StaleTable staleIssues={stats.staleIssues} />
      </div>
    </>
  );
}
