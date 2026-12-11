import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminUsers } from "@/components/admin/admin-users";

export default function AdminUsersPage() {
  return (
    <DashboardShell title="Users" role="admin">
      <AdminUsers />
    </DashboardShell>
  );
}
