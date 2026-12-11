"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { Skeleton } from "@/components/ui/skeleton"
import {
  getDashboardPath,
  isAppRole,
  useAuthSession,
} from "@/lib/auth-session"

function AuthFormSkeleton() {
  return (
    <div
      className="rounded-[1.75rem] border border-border/70 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8"
      aria-busy="true"
    >
      <Skeleton className="h-9 w-40" />
      <Skeleton className="mt-3 h-4 w-full" />
      <div className="mt-7 grid gap-5">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
      <Skeleton className="mt-7 h-12 w-full rounded-full" />
    </div>
  )
}

export function AuthGuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data: session, isPending } = useAuthSession()

  useEffect(() => {
    if (isPending || !session) return

    if (isAppRole(session.user.role)) {
      router.replace(getDashboardPath(session.user.role))
      return
    }

    router.replace("/")
  }, [isPending, router, session])

  if (isPending) return <AuthFormSkeleton />

  if (session) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Redirecting to your dashboard...
      </p>
    )
  }

  return <>{children}</>
}
