import type { ReactNode } from "react"
import { CloudOff, Inbox, ServerCrash } from "lucide-react"

import { cn } from "@/lib/utils"

type ApiStatePanelProps = {
  title: string
  description: string
  tone?: "unavailable" | "error" | "empty"
  action?: ReactNode
  className?: string
}

const toneStyles = {
  unavailable: {
    icon: CloudOff,
    iconClass: "bg-surface-muted text-muted-foreground",
    titleClass: "text-foreground",
  },
  error: {
    icon: ServerCrash,
    iconClass: "bg-red-50 text-red-600",
    titleClass: "text-foreground",
  },
  empty: {
    icon: Inbox,
    iconClass: "bg-mint text-primary",
    titleClass: "text-foreground",
  },
} as const

export function ApiStatePanel({
  title,
  description,
  tone = "error",
  action,
  className,
}: ApiStatePanelProps) {
  const config = toneStyles[tone]
  const Icon = config.icon

  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-3xl border border-border/70 bg-card px-6 py-12 text-center shadow-sm",
        className
      )}
      role="status"
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-2xl",
          config.iconClass
        )}
      >
        <Icon className="size-5" />
      </span>
      <h3 className={cn("mt-5 font-heading text-lg font-bold", config.titleClass)}>{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
