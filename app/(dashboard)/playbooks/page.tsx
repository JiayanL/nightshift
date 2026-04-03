import { Header } from "@/components/layout/header"
import { PlaybookCard } from "@/components/playbooks/playbook-card"
import { playbooks } from "@/lib/playbooks"

export default function PlaybooksPage() {
  return (
    <>
      <Header
        title="Playbooks"
        description="Trigger Devin playbooks to automate issue triage, resolution, and reporting"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {playbooks.map((playbook) => (
          <PlaybookCard key={playbook.id} playbook={playbook} />
        ))}
      </div>
    </>
  )
}
