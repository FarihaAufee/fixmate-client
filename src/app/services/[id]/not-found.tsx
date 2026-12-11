import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ChevronRight, Home, Wrench } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Service not found",
  description: "The requested FixMate service could not be found.",
}

export default function ServiceNotFound() {
  return (
    <section className="container-page py-14 sm:py-20 lg:py-28">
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

      <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-border/70 bg-card p-8 text-center shadow-xl shadow-primary/5 sm:p-12">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-mint text-primary">
          <Wrench className="size-7" />
        </span>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary/80">
          404 · Service details
        </p>
        <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
          We couldn&apos;t find that service
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted-foreground">
          The link may be outdated, or the service ID may be incorrect. Browse the marketplace to
          explore the currently available services.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/services"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 rounded-full px-6 text-sm shadow-sm shadow-primary/20"
            )}
          >
            <ArrowLeft className="size-4" />
            Back to Services
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-full border-primary/15 bg-white px-6 text-sm"
            )}
          >
            Go Home
          </Link>
        </div>
      </div>
    </section>
  )
}
