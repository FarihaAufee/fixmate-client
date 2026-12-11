import { DashboardShell } from "@/components/auth/dashboard-shell"
import { CustomerOverview } from "@/components/customer/customer-overview"

export default function CustomerDashboardPage() {
  return (
    <DashboardShell title="Customer dashboard" role="customer">
      <CustomerOverview />
    </DashboardShell>
  )
}
