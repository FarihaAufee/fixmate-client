import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminOverview } from "@/components/admin/admin-overview";

export default function AdminDashboardPage() {
  return (
    <DashboardShell title="Admin dashboard" role="admin">
      <AdminOverview />
    </DashboardShell>
  );
}
