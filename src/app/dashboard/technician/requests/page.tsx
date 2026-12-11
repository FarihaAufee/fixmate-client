import { DashboardShell } from "@/components/auth/dashboard-shell"
import { TechnicianRequests } from "@/components/technician/technician-requests"

export default function TechnicianRequestsPage() {
  return (
    <DashboardShell title="Booking requests" role="technician">
      <TechnicianRequests />
    </DashboardShell>
  )
}
