import { fetchAllIssues } from "@/lib/linear";
import { Header } from "@/components/layout/header";
import { IssuesTable } from "@/components/issues/issues-table";

export const dynamic = "force-dynamic";

export default async function IssuesPage() {
  const issues = await fetchAllIssues();

  return (
    <>
      <Header
        title="Issues"
        description="All Linear issues across your workspace"
      />
      <IssuesTable issues={issues} />
    </>
  );
}
