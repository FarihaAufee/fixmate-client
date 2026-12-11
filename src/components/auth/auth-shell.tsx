import type { ReactNode } from "react"
import Image from "next/image"
import { BadgeCheck, Clock3, ShieldCheck, Wrench } from "lucide-react"

import { Reveal } from "@/components/home/motion"
import { Logo } from "@/components/layout/logo"

type AuthShellProps = {
  mode: "sign-in" | "sign-up"
  children: ReactNode
}

const authCopy = {
  "sign-in": {
    eyebrow: "WELCOME BACK",
    title: "Good to have you back.",
    description:
      "Your next repair is only a few steps away. Sign in to keep requests, updates and trusted technicians in one place.",
  },
  "sign-up": {
    eyebrow: "JOIN FIXMATE",
    title: "Repairs, handled with confidence.",
    description:
      "Create your account to connect with reliable local technicians and keep every repair moving from request to completion.",
  },
} as const

export function AuthShell({ mode, children }: AuthShellProps) {
  const copy = authCopy[mode]

  return (
    <div className="grid min-h-[calc(100vh-4rem)] bg-background lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-24 size-96 rounded-full bg-mint/15 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 size-[28rem] rounded-full bg-mint/10 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(220,239,228,0.14),transparent_45%)]" />
        </div>

        <div className="relative z-10 flex w-full flex-col justify-between p-8 xl:p-12">
          <div>
            <Logo inverted />
          </div>

          <div className="mt-12 max-w-xl">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-mint backdrop-blur">
                {copy.eyebrow}
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-6 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-5xl">
                {copy.title}
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-5 max-w-lg text-base leading-7 text-mint/85">
                {copy.description}
              </p>
            </Reveal>
          </div>

          <div className="mt-12">
            <Reveal delay={0.2}>
              <div className="rounded-[2rem] border border-white/15 bg-white/10 p-3 shadow-2xl shadow-black/20 backdrop-blur">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-mint/20">
                  <Image
                    src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80"
                    alt="Technician repairing electronic devices at a workbench"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    unoptimized
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/10 to-transparent" />

                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/25 bg-primary/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    <BadgeCheck className="size-3.5" />
                    Vetted repair pros
                  </div>

                  <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/25 bg-white/95 p-3.5 text-foreground shadow-lg">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                      <Wrench className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Every fix, tracked clearly</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        From diagnosis to completion
                      </p>
                    </div>
                    <span className="ml-auto rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-primary">
                      Preview
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <Clock3 className="size-4 text-mint" />
                  <p className="mt-3 font-heading text-base font-bold text-white">
                    Simple booking
                  </p>
                  <p className="mt-1 text-xs leading-5 text-mint/70">
                    Request a repair in a few steps
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <ShieldCheck className="size-4 text-mint" />
                  <p className="mt-3 font-heading text-base font-bold text-white">
                    Clear updates
                  </p>
                  <p className="mt-1 text-xs leading-5 text-mint/70">
                    Know what happens at every stage
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </aside>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:px-10 lg:py-12 xl:px-16">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </section>
    </div>
  )
}
