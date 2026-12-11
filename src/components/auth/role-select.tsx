"use client"

import { User, Wrench } from "lucide-react"

import { FieldError } from "@/components/auth/form-field"
import type { SignUpRole } from "@/lib/auth-validation"
import { cn } from "@/lib/utils"

const roleOptions = [
  {
    value: "customer",
    label: "Customer",
    description: "Book repairs and follow every update",
    icon: User,
  },
  {
    value: "technician",
    label: "Technician",
    description: "Offer trusted repair services",
    icon: Wrench,
  },
] as const

type RoleSelectProps = {
  value: SignUpRole | null
  error?: string
  onChange: (role: SignUpRole) => void
}

export function RoleSelect({ value, error, onChange }: RoleSelectProps) {
  const errorId = "role-error"

  return (
    <fieldset aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm leading-none font-medium text-foreground">
        Account type
        <span aria-hidden="true" className="ml-0.5 text-destructive">
          *
        </span>
      </legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {roleOptions.map((option) => {
          const selected = value === option.value
          const Icon = option.icon

          return (
            <label
              key={option.value}
              className={cn(
                "relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 shadow-sm transition-all outline-none focus-within:ring-3 focus-within:ring-ring/40",
                selected
                  ? "border-primary bg-mint/40"
                  : "border-input bg-white hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                required
                className="sr-only"
              />
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                  {option.description}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-3 top-3 size-4 rounded-full border-2 transition-colors",
                  selected
                    ? "border-primary bg-primary shadow-[inset_0_0_0_3px_white]"
                    : "border-input"
                )}
              />
            </label>
          )
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
