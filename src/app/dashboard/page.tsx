"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { getDashboardPath, isAppRole, useAuthSession } from "@/lib/auth-session";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useAuthSession();

  useEffect(() => {
    if (isPending) return;
    if (!session || !isAppRole(session.user.role)) {
      router.replace("/sign-in");
      return;
    }
    router.replace(getDashboardPath(session.user.role));
  }, [isPending, router, session]);

  return (
    <p className="p-8 text-sm text-muted-foreground" role="status">
      Redirecting to your dashboard...
    </p>
  );
}
