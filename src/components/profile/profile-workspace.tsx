"use client"

import { ProfileForm } from "@/components/profile/profile-form"
import { DashboardShell } from "@/components/auth/dashboard-shell"
import { Skeleton } from "@/components/ui/skeleton"
import { isAppRole, useAuthSession } from "@/lib/auth-session"

function ProfileSkeleton() {
  return (
    <div className="container-page py-10 sm:py-14" aria-busy="true">
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-6 w-40" />
          <Skeleton className="mt-2 h-4 w-48" />
          <div className="mt-5 space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-9 w-48" />
          <Skeleton className="mt-8 h-32 rounded-2xl" />
          <Skeleton className="mt-4 h-80 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function ProfileWorkspace() {
  const { data: session, isPending } = useAuthSession()

  if (isPending) return <ProfileSkeleton />

  const role = session && isAppRole(session.user.role) ? session.user.role : "customer"

  return (
    <DashboardShell title="Profile" role={role}>
      <ProfileForm />
    </DashboardShell>
  )
}
