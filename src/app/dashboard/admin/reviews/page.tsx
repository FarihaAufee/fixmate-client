import { DashboardShell } from "@/components/auth/dashboard-shell";
import { AdminReviews } from "@/components/admin/admin-reviews";

export default function AdminReviewsPage() {
  return (
    <DashboardShell title="Reviews" role="admin">
      <AdminReviews />
    </DashboardShell>
  );
}
