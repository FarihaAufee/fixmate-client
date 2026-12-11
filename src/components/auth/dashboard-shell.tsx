"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDashboardPath,
  signOutAndRedirect,
  useRequireAuth,
  type AppRole,
} from "@/lib/auth-session";
import { cn } from "@/lib/utils";

type DashboardRole = AppRole;

const roleAccess: Record<DashboardRole, AppRole[]> = {
  customer: ["customer"],
  technician: ["technician"],
  admin: ["admin"],
};

const roleLinks: Record<DashboardRole, { label: string; href: string }[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer" },
    { label: "My bookings", href: "/dashboard/customer/bookings" },
    { label: "Payments", href: "/dashboard/customer/payments" },
    { label: "Profile", href: "/dashboard/profile" },
    { label: "Browse services", href: "/services" },
  ],
  technician: [
    { label: "Overview", href: "/dashboard/technician" },
    { label: "My services", href: "/dashboard/technician/my-services" },
    { label: "Booking requests", href: "/dashboard/technician/requests" },
    { label: "Profile", href: "/dashboard/profile" },
    { label: "Service marketplace", href: "/services" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Services", href: "/dashboard/admin/services" },
    { label: "Bookings", href: "/dashboard/admin/bookings" },
    { label: "Reviews", href: "/dashboard/admin/reviews" },
    { label: "Transactions", href: "/dashboard/admin/transactions" },
    { label: "Profile", href: "/dashboard/profile" },
    { label: "Platform services", href: "/services" },
  ],
};

function DashboardSkeleton() {
  return (
    <div className="container-page py-10 sm:py-14" aria-busy="true">
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-48" />
          <div className="mt-5 space-y-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-9 w-72" />
          <Skeleton className="mt-3 h-4 w-64" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="container-page py-16 sm:py-20">
      <div
        className="mx-auto max-w-lg rounded-3xl border border-border/70 bg-card p-8 text-center shadow-sm"
        role="status"
      >
        <h1 className="font-heading text-2xl font-extrabold text-foreground">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
        {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
      </div>
    </div>
  );
}

export function DashboardShell({
  title,
  role,
  children,
}: {
  title: string;
  role: DashboardRole;
  children?: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, isPending, error, isAuthorized } = useRequireAuth(roleAccess[role]);

  if (isPending) return <DashboardSkeleton />;

  if (error) {
    return (
      <DashboardState
        title="We couldn't verify your session"
        description="Check your connection and try again. Your sign-in is still handled by the FixMate server."
        action={
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => window.location.reload()}
          >
            Try again
          </Button>
        }
      />
    );
  }

  if (!session) {
    return (
      <DashboardState
        title="Redirecting to sign in"
        description="You need to be signed in to open this dashboard."
      />
    );
  }

  if (!isAuthorized) {
    return (
      <DashboardState
        title="Redirecting to your dashboard"
        description={`This dashboard is for ${role} accounts. Taking you back to your own dashboard.`}
        action={
          <Link
            href={getDashboardPath(session.user.role)}
            className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full")}
          >
            Go now
          </Link>
        }
      />
    );
  }

  const links = roleLinks[role];

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              {role} workspace
            </p>
            <p className="mt-2 font-heading text-lg font-bold text-foreground">
              {session.user.name}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{session.user.email}</p>
            <nav className="mt-5 flex flex-col gap-1" aria-label={`${role} dashboard navigation`}>
              {links.map((link) => {
                const isActive = pathname === link.href;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-mint/60 hover:text-primary",
                      isActive
                        ? "bg-mint/70 text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <Button
              variant="outline"
              className="mt-5 h-10 w-full rounded-full"
              onClick={() => signOutAndRedirect(router)}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </aside>

        <section className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Dashboard
          </p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-foreground">{title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Signed in as {session.user.name} ({session.user.role}).
          </p>
          {children ? (
            <div className="mt-8">{children}</div>
          ) : (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <p className="font-heading text-lg font-bold text-foreground">
                    Role-protected area
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    This {role} view is guarded by your session. The FixMate server remains the
                    authority for every API request.
                  </p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <p className="font-heading text-lg font-bold text-foreground">Next steps</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Business features for this role will be added in later phases without changing
                    this guard.
                  </p>
                </div>
              </div>
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "mt-6 h-11 rounded-full border-primary/15 bg-white px-5 text-sm"
                )}
              >
                Browse services
                <ArrowUpRight className="size-4" />
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
