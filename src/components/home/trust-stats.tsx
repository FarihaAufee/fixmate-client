import type { LucideIcon } from "lucide-react"
import { BadgeCheck, ClipboardCheck, Users, Wrench } from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { fetchPlatformStats } from "@/lib/api/site"
import type { PlatformStats } from "@/lib/api/types"

import { Reveal, Stagger, StaggerItem } from "./motion"
import { SectionHeading } from "./section-heading"

type StatCard = {
  key: keyof PlatformStats
  label: string
  detail: string
  icon: LucideIcon
}

const cards: StatCard[] = [
  {
    key: "customers",
    label: "Total customers",
    detail: "Registered customers using FixMate to book repairs.",
    icon: Users,
  },
  {
    key: "technicians",
    label: "Total technicians",
    detail: "Technicians registered to provide repair services.",
    icon: BadgeCheck,
  },
  {
    key: "completedBookings",
    label: "Completed bookings",
    detail: "Repair bookings successfully completed on the platform.",
    icon: ClipboardCheck,
  },
  {
    key: "approvedServices",
    label: "Approved services",
    detail: "Active services approved and available for booking.",
    icon: Wrench,
  },
]

function formatCount(value: number): string {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)).toLocaleString() : "0"
}

export async function TrustStats() {
  const result = await fetchPlatformStats()

  return (
    <section className="section-y border-y border-border/60 bg-white/50">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Platform activity"
            title="Real activity from the FixMate platform"
            description="Live counts from the FixMate database."
            align="center"
          />
        </Reveal>

        {!result.ok ? (
          <ApiStatePanel
            className="mt-10"
            tone={result.error.code === "API_URL_MISSING" ? "unavailable" : "error"}
            title="Platform stats unavailable"
            description={result.error.message}
          />
        ) : (
          <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" delayChildren={0.08}>
            {cards.map((card) => {
              const Icon = card.icon
              const value = formatCount(result.data[card.key])

              return (
                <StaggerItem key={card.key}>
                  <article className="group h-full rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-mint text-primary ring-1 ring-primary/10">
                        <Icon className="size-5" />
                      </span>
                    </div>
                    <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-foreground">
                      {value}
                    </p>
                    <h3 className="mt-1 font-heading text-base font-bold text-foreground">
                      {card.label}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.detail}</p>
                  </article>
                </StaggerItem>
              )
            })}
          </Stagger>
        )}
      </div>
    </section>
  )
}
