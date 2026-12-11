import { cache } from "react";
import { headers } from "next/headers";

import { resolveAuthBaseUrl } from "@/lib/auth-base-url";

export type DashboardRole = "customer" | "technician" | "admin";

export type DashboardSession = {
  user: {
    id: string;
    name: string;
    email: string;
    role: DashboardRole;
  };
  session?: unknown;
};

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "customer" || value === "technician" || value === "admin";
}

export function getDashboardPath(role: DashboardRole): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "technician") return "/dashboard/technician";
  return "/dashboard/customer";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const getDashboardSession = cache(
  async (): Promise<DashboardSession | null> => {
    const requestHeaders = await headers();
    const cookie = requestHeaders.get("cookie");

    if (!cookie) return null;

    try {
      const response = await fetch(
        `${resolveAuthBaseUrl()}/api/auth/get-session`,
        {
          headers: { cookie },
          cache: "no-store",
        }
      );

      if (!response.ok) return null;

      const data: unknown = await response.json();
      if (!isRecord(data) || !isRecord(data.user)) return null;

      const user = data.user;
      if (
        typeof user.id !== "string" ||
        typeof user.name !== "string" ||
        typeof user.email !== "string" ||
        !isDashboardRole(user.role)
      ) {
        return null;
      }

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        session: data.session,
      };
    } catch {
      return null;
    }
  }
);
