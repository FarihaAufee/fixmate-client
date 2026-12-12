import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import {
  getDashboardPath,
  getDashboardSession,
} from "@/lib/auth-server";

export const instant = false;

export default async function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getDashboardSession();

  if (!session) {
    return <>{children}</>;
  }

  if (session.user.role !== "customer") {
    redirect(getDashboardPath(session.user.role));
  }

  return <>{children}</>;
}
