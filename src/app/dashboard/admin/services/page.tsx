import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminServices } from "@/components/admin/admin-services";

export default function AdminServicesPage() {
  return (
    <DashboardShell title="Service approvals" role="admin">
      <AdminServices />
    </DashboardShell>
  );
}
