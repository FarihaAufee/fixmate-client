import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  Home,
  MapPin,
  ShieldCheck,
  Store,
  Wrench,
} from "lucide-react"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { getServiceImageSrc, isUnoptimizedImage } from "@/lib/image-src"
import { formatServicePrice, type ServiceDetailView } from "@/lib/service-details"
import { cn } from "@/lib/utils"

export function ServiceDetailsBreadcrumb() {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <li>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Home className="size-4" />
            Home
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="size-4 text-muted-foreground/60" />
        </li>
        <li>
          <Link
            href="/services"
            className="rounded-md transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Services
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="size-4 text-muted-foreground/60" />
        </li>
        <li aria-current="page" className="font-medium text-foreground">
          Service Details
        </li>
      </ol>
    </nav>
  )
}

export function BackToServicesLink({ className }: { className?: string }) {
  return (
    <Link
      href="/services"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-white px-3.5 py-2 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-mint/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
    >
      <ArrowLeft className="size-4" />
      Back to Services
    </Link>
  )
}

type FactProps = {
  icon: ReactNode
  label: string
  value: ReactNode
  className?: string
}

function OverviewFact({ icon, label, value, className }: FactProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border/60 bg-background/70 p-3.5",
        className
      )}
    >
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-mint text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">{value}</dd>
      </div>
    </div>
  )
}

export function ServiceOverview({ detail }: { detail: ServiceDetailView }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl shadow-primary/5">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted sm:aspect-[16/9]">
        <Image
          src={getServiceImageSrc(detail.image)}
          alt={`${detail.title} repair service`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          unoptimized={isUnoptimizedImage(getServiceImageSrc(detail.image))}
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink/50 to-transparent" />
        <Badge className="absolute bottom-4 left-4 border border-white/40 bg-white/90 text-primary shadow-sm backdrop-blur">
          {detail.category}
        </Badge>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
              detail.serviceMode === "Home Visit"
                ? "bg-mint text-primary"
                : "bg-surface-muted text-foreground"
            )}
          >
            {detail.serviceMode === "Home Visit" ? (
              <Wrench className="size-3.5" />
            ) : (
              <Store className="size-3.5" />
            )}
            {detail.serviceMode}
          </span>
          <Badge
            variant="outline"
            className={cn(
              "border-primary/15 bg-white/70 text-muted-foreground",
              !detail.available && "border-red-200 bg-red-50 text-red-600"
            )}
          >
            {detail.availabilityLabel ?? (detail.available ? "Available" : "Unavailable")}
          </Badge>
        </div>

        <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-foreground sm:text-4xl lg:text-[2.7rem]">
          {detail.title}
        </h1>
        {detail.summary ? (
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            {detail.summary}
          </p>
        ) : null}

        <dl className="mt-7 grid gap-3 sm:grid-cols-2">
          <OverviewFact
            icon={<span className="font-heading text-sm font-bold">৳</span>}
            label="Starting price"
            value={formatServicePrice(detail.startingPrice)}
          />
          {detail.estimatedDuration ? (
            <OverviewFact
              icon={<Clock3 className="size-4" />}
              label="Estimated duration"
              value={detail.estimatedDuration}
            />
          ) : null}
          <OverviewFact
            icon={
              detail.serviceMode === "Home Visit" ? (
                <Wrench className="size-4" />
              ) : (
                <Store className="size-4" />
              )
            }
            label="Service mode"
            value={detail.serviceMode}
          />
          <OverviewFact icon={<MapPin className="size-4" />} label="Service area" value={detail.area} />
          <OverviewFact
            icon={
              <span
                className={cn(
                  "size-2 rounded-full shadow-[0_0_0_4px_rgba(5,150,105,0.14)]",
                  detail.available ? "bg-emerald-600" : "bg-red-500"
                )}
              />
            }
            label="Availability"
            value={detail.available ? "Accepting requests" : "Not accepting requests"}
            className="sm:col-span-2"
          />
        </dl>
      </div>
    </div>
  )
}

export function ServiceDescription({ detail }: { detail: ServiceDetailView }) {
  const hasContent =
    detail.description.length > 0 ||
    detail.included.length > 0 ||
    detail.repairInformation.length > 0

  return (
    <div className="space-y-10">
      {!hasContent ? (
        <ApiStatePanel
          tone="empty"
          title="Detailed service information unavailable"
          description="The connected API did not provide extra details for this service."
        />
      ) : null}

      {detail.description.length > 0 ? (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary/80">
            About this service
          </p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground">
            Service details
          </h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-muted-foreground">
            {detail.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      ) : null}

      {detail.included.length > 0 ? (
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground">What&apos;s included</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {detail.included.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border border-border/60 bg-card p-3.5 text-sm text-foreground shadow-sm"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-primary">
                  <Check className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {detail.repairInformation.length > 0 ? (
        <div>
          <h3 className="font-heading text-xl font-bold text-foreground">Repair information</h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {detail.repairInformation.map((item, index) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-mint font-heading text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <h4 className="mt-3 font-heading text-sm font-bold text-foreground">{item.title}</h4>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function TechnicianCard({ detail }: { detail: ServiceDetailView }) {
  const { technician } = detail

  return (
    <Card className="border-border/70 bg-card py-0 shadow-xl shadow-primary/5">
      <CardContent className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/80">
              Your technician
            </p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-foreground">
              Service professional
            </h2>
          </div>
          {technician?.verified ? (
            <Badge variant="secondary" className="gap-1 bg-mint text-primary">
              <BadgeCheck className="size-3" />
              Verified
            </Badge>
          ) : null}
        </div>

        <div className="mt-6 flex items-center gap-4">
          <Avatar className="size-16 border border-primary/10 bg-mint">
            <AvatarFallback className="bg-mint font-heading text-lg font-bold text-primary">
              {detail.technicianInitials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="font-heading text-xl font-bold text-foreground">
              {detail.technicianName}
            </h3>
            {technician?.role ? (
              <p className="mt-1 text-sm text-muted-foreground">{technician.role}</p>
            ) : null}
            {technician?.rating ? (
              <p className="mt-1 text-sm font-medium text-primary">{technician.rating} rating</p>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1 border-primary/15 bg-white/70">
            <MapPin className="size-3" />
            {technician?.area ?? detail.area}
          </Badge>
          {technician?.verified ? (
            <Badge variant="outline" className="gap-1 border-primary/15 bg-white/70">
              <ShieldCheck className="size-3" />
              Profile checked
            </Badge>
          ) : null}
        </div>

        {technician ? (
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border/60 pt-5 text-sm">
            {technician.expertise ? (
              <div className="col-span-2">
                <dt className="text-muted-foreground">Core expertise</dt>
                <dd className="mt-1 font-semibold text-foreground">{technician.expertise}</dd>
              </div>
            ) : null}
            {technician.experience ? (
              <div>
                <dt className="text-muted-foreground">Experience</dt>
                <dd className="mt-1 font-semibold text-foreground">{technician.experience}</dd>
              </div>
            ) : null}
            {technician.completedJobs ? (
              <div>
                <dt className="text-muted-foreground">Jobs completed</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {technician.completedJobs}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="mt-6 border-t border-border/60 pt-5 text-sm leading-6 text-muted-foreground">
            Technician details are not provided for this service.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
