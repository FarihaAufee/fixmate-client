"use client"

import type { FormEvent } from "react"
import { useEffect, useState } from "react"
import { AlertCircle, Loader2, Search, ShieldCheck, UserRound } from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/admin/admin-pagination"
import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ApiError } from "@/lib/api/client"
import {
  fetchAdminUsers,
  updateAdminUserRole,
} from "@/lib/api/admin"
import {
  adminAssignableRoles,
  type AdminAssignableRole,
  type AdminUser,
  type UserRole,
} from "@/lib/api/types"
import { useAuthSession } from "@/lib/auth-session"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 20

type RoleFilter = UserRole | "all"

const roleLabels: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
}

const roleStyles: Record<UserRole, string> = {
  customer: "border-slate-200 bg-slate-50 text-slate-600",
  technician: "border-sky-200 bg-sky-50 text-sky-700",
  admin: "border-indigo-200 bg-indigo-50 text-indigo-700",
}

function UsersSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-14 rounded-xl" />
      ))}
    </div>
  )
}

export function AdminUsers() {
  const { data: session } = useAuthSession()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState<number | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [page, setPage] = useState(1)
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all")
  const [searchInput, setSearchInput] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [targetUser, setTargetUser] = useState<AdminUser | null>(null)
  const [targetRole, setTargetRole] = useState<AdminAssignableRole>("customer")
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selfId = session?.user.id
  const selfEmail = session?.user.email?.trim().toLowerCase()

  useEffect(() => {
    let cancelled = false

    fetchAdminUsers({
      role: roleFilter === "all" ? undefined : roleFilter,
      search: appliedSearch || undefined,
      page,
      limit: PAGE_SIZE,
    }).then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setUsers(result.data)
      setTotal(result.meta?.total)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [appliedSearch, page, reloadKey, roleFilter])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  function isSelf(user: AdminUser) {
    if (selfId && user.id === selfId) return true
    return Boolean(selfEmail && user.email.trim().toLowerCase() === selfEmail)
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(searchInput.trim())
  }

  function openRoleDialog(user: AdminUser) {
    if (isSelf(user)) return
    setActionError(null)
    setTargetRole(user.role === "technician" ? "technician" : "customer")
    setTargetUser(user)
  }

  async function handleConfirmRole() {
    if (!targetUser) return

    setIsSubmitting(true)
    setActionError(null)

    try {
      const result = await updateAdminUserRole(targetUser.id, { role: targetRole })

      if (!result.ok) {
        setActionError(result.error.message)
        toast.error("Role could not be updated", {
          description: result.error.message,
        })
        return
      }

      toast.success("Role updated", {
        description: `${result.data.name ?? result.data.email} is now a ${roleLabels[
          result.data.role
        ].toLowerCase()}.`,
      })
      setTargetUser(null)
      reload()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="text-sm leading-6 text-amber-800">
            Roles can only be changed between customer and technician. You cannot change your
            own role. The server enforces both rules.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
        <form onSubmit={handleSearch} className="flex w-full items-end gap-2 sm:w-auto">
          <label className="block w-full sm:w-64">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Search
            </span>
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, email, or phone"
              className="mt-2 h-10 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
            />
          </label>
          <Button type="submit" variant="outline" className="h-10 rounded-full px-4 text-sm">
            <Search className="size-4" />
            Search
          </Button>
        </form>

        <label className="block w-full sm:w-48">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Filter by role
          </span>
          <select
            value={roleFilter}
            onChange={(event) => {
              setPage(1)
              setRoleFilter(event.target.value as RoleFilter)
            }}
            className="mt-2 h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All roles</option>
            <option value="customer">Customers</option>
            <option value="technician">Technicians</option>
            <option value="admin">Admins</option>
          </select>
        </label>
      </div>

      {isLoading ? (
        <UsersSkeleton />
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Users unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : users.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No users found"
          description="No accounts match the current search and role filter."
          action={
            appliedSearch || roleFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full px-4 text-sm"
                onClick={() => {
                  setSearchInput("")
                  setAppliedSearch("")
                  setRoleFilter("all")
                  setPage(1)
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="rounded-2xl border border-border/70 bg-card p-2 shadow-sm sm:p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Area</TableHead>
                  <TableHead className="hidden lg:table-cell">Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const self = isSelf(user)

                  return (
                    <TableRow key={user.id}>
                      <TableCell className="whitespace-normal">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-primary">
                            <UserRound className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-semibold text-foreground">
                              {user.name ?? "Unnamed user"}
                              {self ? (
                                <Badge variant="outline" className="border-primary/20 bg-mint/50 text-primary">
                                  You
                                </Badge>
                              ) : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(roleStyles[user.role], "capitalize")}
                        >
                          {roleLabels[user.role]}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden max-w-[10rem] truncate whitespace-normal text-muted-foreground md:table-cell">
                        {user.area || "—"}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {user.phone || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        {self ? (
                          <span className="text-xs text-muted-foreground">Current account</span>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-full"
                            onClick={() => openRoleDialog(user)}
                          >
                            Change role
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <AdminPagination
            page={page}
            limit={PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}

      <Dialog
        open={targetUser !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) {
            setTargetUser(null)
            setActionError(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold">Change user role</DialogTitle>
            <DialogDescription>
              {targetUser
                ? `Update the role for ${targetUser.name ?? targetUser.email}. This changes what the account can access.`
                : "Update this account role."}
            </DialogDescription>
          </DialogHeader>

          <div>
            <Label htmlFor="role-select" className="text-foreground">
              New role
            </Label>
            <select
              id="role-select"
              value={targetRole}
              onChange={(event) => {
                setTargetRole(event.target.value as AdminAssignableRole)
                setActionError(null)
              }}
              className="mt-2 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {adminAssignableRoles.map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </select>
          </div>

          {actionError ? (
            <div
              role="alert"
              className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {actionError}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                setTargetUser(null)
                setActionError(null)
              }}
            >
              Cancel
            </Button>
            <Button type="button" disabled={isSubmitting} onClick={handleConfirmRole}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting ? "Updating..." : "Update role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
