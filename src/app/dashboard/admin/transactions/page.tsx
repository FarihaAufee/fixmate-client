import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminTransactions } from "@/components/admin/admin-transactions";

export default function AdminTransactionsPage() {
  return (
    <DashboardShell title="Transactions" role="admin">
      <AdminTransactions />
    </DashboardShell>
  );
}
