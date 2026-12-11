import { DashboardShell } from "@/components/auth/dashboard-shell"
import { TechnicianServices } from "@/components/technician/technician-services"

export default function TechnicianServicesPage() {
  return (
    <DashboardShell title="My services" role="technician">
      <TechnicianServices />
    </DashboardShell>
  )
}
