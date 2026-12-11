"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

export type AppRole = "customer" | "technician" | "admin";

export function isAppRole(value: unknown): value is AppRole {
  return value === "customer" || value === "technician" || value === "admin";
}

export function useAuthSession() {
  return authClient.useSession();
}

export function getDashboardPath(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "technician") return "/dashboard/technician";
  return "/dashboard/customer";
}

export function getDashboardLabel(role?: string | null) {
  if (role === "admin") return "Admin dashboard";
  if (role === "technician") return "Technician dashboard";
  return "Customer dashboard";
}

export function useRequireAuth(allowedRoles?: AppRole[]) {
  const router = useRouter();
  const { data: session, isPending, error } = useAuthSession();
  const role = session && isAppRole(session.user.role) ? session.user.role : null;
  const isAuthorized = Boolean(
    session && role && (!allowedRoles || allowedRoles.includes(role))
  );

  useEffect(() => {
    if (isPending || error) return;
    if (!session || !role) {
      router.replace("/sign-in");
      return;
    }
    if (allowedRoles && !allowedRoles.includes(role)) {
      router.replace(getDashboardPath(role));
    }
  }, [allowedRoles, error, isPending, role, router, session]);

  return { session, isPending, error, role, isAuthorized };
}

export async function signOutAndRedirect(router: { push: (href: string) => void; refresh: () => void }) {
  await authClient.signOut().catch(() => undefined);
  router.push("/");
  router.refresh();
}
