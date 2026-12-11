import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import {
  getDashboardPath,
  getDashboardSession,
} from "@/lib/auth-server";

export const instant = false;

export default async function TechnicianDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getDashboardSession();

  if (!session) {
    redirect("/sign-in");
  }

  if (session.user.role !== "technician") {
    redirect(getDashboardPath(session.user.role));
  }

  return <>{children}</>;
}
