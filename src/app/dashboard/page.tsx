import { redirect } from "next/navigation";

import {
  getDashboardPath,
  getDashboardSession,
} from "@/lib/auth-server";

export const instant = false;

export default async function DashboardIndexPage() {
  const session = await getDashboardSession();

  if (!session) {
    redirect("/sign-in");
  }

  redirect(getDashboardPath(session.user.role));
}
