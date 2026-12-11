"use client"

import type { FormEvent } from "react"
import { useEffect, useState } from "react"
import { CalendarRange, RotateCcw, Search } from "lucide-react"
import { toast } from "sonner"

import { AdminPagination } from "@/components/admin/admin-pagination"
import { ApiStatePanel } from "@/components/common/api-state-panel"
import { RetryButton } from "@/components/common/retry-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { fetchAdminTransactions } from "@/lib/api/admin"
import type { Payment } from "@/lib/api/types"
import { formatServicePrice } from "@/lib/service-details"
import { formatBookingDate } from "@/lib/technician-display"

const PAGE_SIZE = 20

type AppliedFilters = {
  from: string
  to: string
  technicianEmail: string
}

const emptyFilters: AppliedFilters = { from: "", to: "", technicianEmail: "" }

function dayStart(value: string) {
  return value ? `${value}T00:00:00.000` : undefined
}

function dayEnd(value: string) {
  return value ? `${value}T23:59:59.999` : undefined
}

function TransactionsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} className="h-16 rounded-xl" />
      ))}
    </div>
  )
}

export function AdminTransactions() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [total, setTotal] = useState<number | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [page, setPage] = useState(1)
  const [fromInput, setFromInput] = useState("")
  const [toInput, setToInput] = useState("")
  const [technicianInput, setTechnicianInput] = useState("")
  const [applied, setApplied] = useState<AppliedFilters>(emptyFilters)

  useEffect(() => {
    let cancelled = false

    fetchAdminTransactions({
      from: dayStart(applied.from),
      to: dayEnd(applied.to),
      technicianEmail: applied.technicianEmail || undefined,
      page,
      limit: PAGE_SIZE,
    }).then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setError(result.error)
        setIsLoading(false)
        return
      }

      setPayments(result.data)
      setTotal(result.meta?.total)
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [applied, page, reloadKey])

  function reload() {
    setIsLoading(true)
    setError(null)
    setReloadKey((current) => current + 1)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (fromInput && toInput && fromInput > toInput) {
      toast.error("Invalid date range", {
        description: "The start date must be before the end date.",
      })
      return
    }

    setPage(1)
    setApplied({
      from: fromInput,
      to: toInput,
      technicianEmail: technicianInput.trim(),
    })
  }

  function clearFilters() {
    setFromInput("")
    setToInput("")
    setTechnicianInput("")
    setApplied(emptyFilters)
    setPage(1)
  }

  const hasFilters = Boolean(
    applied.from || applied.to || applied.technicianEmail
  )

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-end gap-3">
          <label className="block w-full sm:w-44">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              From date
            </span>
            <Input
              type="date"
              value={fromInput}
              max={toInput || undefined}
              onChange={(event) => setFromInput(event.target.value)}
              className="mt-2 h-10 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
            />
          </label>
          <label className="block w-full sm:w-44">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              To date
            </span>
            <Input
              type="date"
              value={toInput}
              min={fromInput || undefined}
              onChange={(event) => setToInput(event.target.value)}
              className="mt-2 h-10 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
            />
          </label>
          <label className="block w-full sm:w-64">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Technician email
            </span>
            <Input
              type="email"
              value={technicianInput}
              onChange={(event) => setTechnicianInput(event.target.value)}
              placeholder="technician@example.com"
              className="mt-2 h-10 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" className="h-10 rounded-full px-4 text-sm">
              <Search className="size-4" />
              Apply
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-4 text-sm"
              onClick={clearFilters}
              disabled={!fromInput && !toInput && !technicianInput}
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>
          </div>
        </div>
      </form>

      {isLoading ? (
        <TransactionsSkeleton />
      ) : error ? (
        <ApiStatePanel
          tone={error.code === "API_URL_MISSING" ? "unavailable" : "error"}
          title="Transactions unavailable"
          description={error.message}
          action={<RetryButton onRetry={reload} />}
        />
      ) : payments.length === 0 ? (
        <ApiStatePanel
          tone="empty"
          title="No transactions found"
          description={
            hasFilters
              ? "No payments match the selected date range and technician."
              : "Confirmed payments will appear here as customers check out."
          }
          action={
            hasFilters ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-full px-4 text-sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarRange className="size-4 text-primary" />
            {typeof total === "number"
              ? `${total} transaction${total === 1 ? "" : "s"}`
              : "Transactions"}
          </div>

          <div className="rounded-2xl border border-border/70 bg-card p-2 shadow-sm sm:p-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead className="hidden md:table-cell">Customer</TableHead>
                  <TableHead className="hidden lg:table-cell">Technician</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead>Paid</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="whitespace-normal">
                      <p className="font-semibold text-foreground">{payment.serviceTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {payment.transactionId || payment.stripeSessionId || payment.id}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p className="font-medium text-foreground">{payment.customerName}</p>
                      <p className="text-xs text-muted-foreground">{payment.customerEmail}</p>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <p className="text-muted-foreground">{payment.technicianName}</p>
                      <p className="text-xs text-muted-foreground">{payment.technicianEmail}</p>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      {formatServicePrice(payment.amount)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        variant="outline"
                        className="border-emerald-200 bg-emerald-50 text-emerald-700 capitalize"
                      >
                        {payment.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatBookingDate(payment.paidAt ?? payment.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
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
    </div>
  )
}
