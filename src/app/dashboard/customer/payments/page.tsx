import { DashboardShell } from "@/components/auth/dashboard-shell"
import { CustomerPayments } from "@/components/customer/customer-payments"

export default function CustomerPaymentsPage() {
  return (
    <DashboardShell title="Payments" role="customer">
      <CustomerPayments />
    </DashboardShell>
  )
}
