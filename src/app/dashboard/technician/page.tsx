import { DashboardShell } from "@/components/auth/dashboard-shell"
import { TechnicianOverview } from "@/components/technician/technician-overview"

export default function TechnicianDashboardPage() {
  return (
    <DashboardShell title="Technician overview" role="technician">
      <TechnicianOverview />
    </DashboardShell>
  )
}
