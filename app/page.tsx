import { fetchDashboardStats } from "@/lib/linear";
import { Header } from "@/components/layout/header";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { StatusChart } from "@/components/dashboard/status-chart";
import { RecentIssues } from "@/components/dashboard/recent-issues";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const stats = await fetchDashboardStats();

  return (
    <>
      <Header
        title="Dashboard"
        description="Overview of your Linear issues"
      />
      <div className="space-y-8">
        <SummaryCards total={stats.total} byStatus={stats.byStatus} />
        <div className="grid gap-8 lg:grid-cols-2">
          <StatusChart byStatus={stats.byStatus} />
          <RecentIssues issues={stats.recentIssues} />
        </div>
      </div>
    </>
  );
}
