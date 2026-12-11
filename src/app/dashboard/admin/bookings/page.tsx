import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminBookings } from "@/components/admin/admin-bookings";

export default function AdminBookingsPage() {
  return (
    <DashboardShell title="Bookings" role="admin">
      <AdminBookings />
    </DashboardShell>
  );
}
