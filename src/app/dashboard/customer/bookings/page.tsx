import { DashboardShell } from "@/components/auth/dashboard-shell"
import { CustomerBookings } from "@/components/customer/customer-bookings"

export default function CustomerBookingsPage() {
  return (
    <DashboardShell title="My bookings" role="customer">
      <CustomerBookings />
    </DashboardShell>
  )
}
