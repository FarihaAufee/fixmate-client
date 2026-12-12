import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import {
  getDashboardPath,
  getDashboardSession,
} from "@/lib/auth-server";

export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getDashboardSession();

  if (!session) {
    return <>{children}</>;
  }

  if (session.user.role !== "admin") {
    redirect(getDashboardPath(session.user.role));
  }

  return <>{children}</>;
}
