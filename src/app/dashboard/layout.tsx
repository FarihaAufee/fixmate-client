import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getDashboardSession } from "@/lib/auth-server";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getDashboardSession();

  if (session) {
    return <>{children}</>;
  }

  // No session cookie on this domain (expected in cross-origin deployments);
  // DashboardShell performs client-side auth/role verification.
  return <>{children}</>;
}
