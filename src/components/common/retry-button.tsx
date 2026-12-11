"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function RetryButton({
  label = "Try again",
  className,
  onRetry,
  disabled = false,
}: {
  label?: string
  className?: string
  onRetry?: () => void
  disabled?: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const isRetrying = isPending || disabled

  function handleRetry() {
    if (onRetry) {
      onRetry()
      return
    }

    startTransition(() => router.refresh())
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        "h-10 rounded-full border-primary/15 bg-white px-5 text-sm",
        className
      )}
      onClick={handleRetry}
      disabled={isRetrying}
    >
      <RefreshCw className={cn("size-4", isRetrying && "animate-spin")} />
      {isRetrying ? "Retrying..." : label}
    </Button>
  )
}
