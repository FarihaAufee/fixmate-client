"use client"

import type { FormEvent } from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { toast } from "sonner"

import { PasswordField, TextField } from "@/components/auth/form-field"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { RoleSelect } from "@/components/auth/role-select"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { getDashboardPath } from "@/lib/auth-session"
import type { AuthSubmitHandler } from "@/lib/auth-integration"
import {
  getSignUpValues,
  hasValidationErrors,
  validateSignUp,
  type SignUpErrors,
  type SignUpRole,
  type SignUpValues,
} from "@/lib/auth-validation"

type FieldName = keyof SignUpErrors

type SignUpFormProps = {
  onSubmit?: AuthSubmitHandler<SignUpValues>
}

export function SignUpForm({ onSubmit }: SignUpFormProps) {
  const router = useRouter()
  const [errors, setErrors] = useState<SignUpErrors>({})
  const [role, setRole] = useState<SignUpRole | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function clearError(field: FieldName) {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const values = getSignUpValues(new FormData(event.currentTarget))
    const nextErrors = validateSignUp(values)
    const firstInvalidField = (Object.keys(nextErrors) as FieldName[])[0]

    setErrors(nextErrors)

    if (hasValidationErrors(nextErrors)) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)
        ?.focus()
      toast.error("Check the highlighted fields", {
        description: "Fix the inline messages before continuing.",
      })
      return
    }

    if (!values.role) return

    setIsSubmitting(true)

    try {
      if (onSubmit) {
        const result = await onSubmit(values)
        if (result.ok) {
          toast.success("Account created", { description: `Welcome to FixMate, ${result.user.name}.` })
          router.push(getDashboardPath(result.user.role))
          router.refresh()
        } else {
          toast.error("Registration failed", { description: result.message })
        }
        return
      }

      const { data, error } = await authClient.signUp.email({
        name: values.fullName,
        email: values.email,
        password: values.password,
        role: values.role,
        fetchOptions: {
          onSuccess: async () => {
            await authClient.getSession()
          },
        },
      } as {
        name: string
        email: string
        password: string
        role: "customer" | "technician"
        fetchOptions: { onSuccess: () => Promise<void> }
      })

      if (error) {
        toast.error("Registration failed", { description: error.message || "Could not create your account." })
        return
      }

      await authClient.getSession()
      const nextRole = (data?.user as { role?: string } | undefined)?.role ?? values.role
      toast.success("Account created", { description: "Welcome to FixMate." })
      router.refresh()
      router.push(getDashboardPath(nextRole))
    } catch (error) {
      toast.error("Registration failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-[1.75rem] border border-border/70 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
        Create your account
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Choose how you want to use FixMate and we&apos;ll tailor the experience for you.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-7">
        <div className="grid gap-5">
          <TextField
            id="fullName"
            name="fullName"
            label="Full Name"
            autoComplete="name"
            placeholder="e.g. Alex Morgan"
            error={errors.fullName}
            onChange={() => clearError("fullName")}
          />
          <TextField
            id="email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email}
            onChange={() => clearError("email")}
          />
          <PasswordField
            id="password"
            name="password"
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            hint="Use at least 8 characters with uppercase and lowercase letters."
            error={errors.password}
            onChange={() => {
              clearError("password")
              clearError("confirmPassword")
            }}
          />
          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            error={errors.confirmPassword}
            onChange={() => clearError("confirmPassword")}
          />
          <RoleSelect
            value={role}
            error={errors.role}
            onChange={(nextRole) => {
              setRole(nextRole)
              clearError("role")
            }}
          />
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-7 h-12 w-full rounded-full text-sm shadow-lg shadow-primary/20"
        >
          Create account
          <ArrowRight className="size-4" />
        </Button>

        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Your account is created securely on the FixMate server. Public sign-up is limited to customer and technician.
        </p>

        <div className="mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            or
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleSignInButton
          callbackURL="/dashboard"
          errorCallbackURL="/sign-up"
        />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  )
}
