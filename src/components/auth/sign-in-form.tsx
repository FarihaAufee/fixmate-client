"use client"

import type { FormEvent } from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { FcGoogle } from "react-icons/fc"
import { toast } from "sonner"

import { PasswordField, TextField } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { getDashboardPath, isAppRole } from "@/lib/auth-session"
import type { AuthSubmitHandler } from "@/lib/auth-integration"
import {
  getSignInValues,
  hasValidationErrors,
  validateSignIn,
  type SignInErrors,
  type SignInValues,
} from "@/lib/auth-validation"

type FieldName = keyof SignInErrors

type SignInFormProps = {
  onSubmit?: AuthSubmitHandler<SignInValues>
}

export function SignInForm({ onSubmit }: SignInFormProps) {
  const router = useRouter()
  const [errors, setErrors] = useState<SignInErrors>({})
  const [rememberMe, setRememberMe] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function clearError(field: FieldName) {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const values = getSignInValues(new FormData(event.currentTarget))
    const nextErrors = validateSignIn(values)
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

    setIsSubmitting(true)

    try {
      if (onSubmit) {
        const result = await onSubmit(values)
        if (result.ok) {
          toast.success("Signed in", { description: `Welcome back, ${result.user.name}.` })
          router.push(getDashboardPath(result.user.role))
          router.refresh()
        } else {
          toast.error("Sign-in failed", { description: result.message })
        }
        return
      }

      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe,
        fetchOptions: {
          onSuccess: async () => {
            await authClient.getSession()
          },
        },
      })

      if (error) {
        toast.error("Sign-in failed", { description: error.message || "Invalid email or password." })
        return
      }

      const sessionResult = await authClient.getSession()
      const sessionRole = sessionResult.data?.user?.role
      const role = isAppRole(sessionRole)
        ? sessionRole
        : (data?.user as { role?: string } | undefined)?.role
      toast.success("Signed in", { description: "Welcome back." })
      router.refresh()
      router.push(getDashboardPath(role))
    } catch (error) {
      toast.error("Sign-in failed", {
        description: error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-[1.75rem] border border-border/70 bg-card p-6 shadow-xl shadow-primary/5 sm:p-8">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
        Welcome back
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Enter your details to continue to your FixMate account.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-7">
        <div className="grid gap-5">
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
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password}
            onChange={() => clearError("password")}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Checkbox
              id="rememberMe"
              name="rememberMe"
              checked={rememberMe}
              onCheckedChange={setRememberMe}
            />
            <Label
              htmlFor="rememberMe"
              className="cursor-pointer font-normal text-muted-foreground"
            >
              Remember me
            </Label>
          </div>
          <button
            type="button"
            onClick={() =>
              toast.info("Password reset is not connected", {
                description: "This is a placeholder for a future phase.",
              })
            }
            className="text-xs font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-7 h-12 w-full rounded-full text-sm shadow-lg shadow-primary/20"
        >
          Sign in
          <ArrowRight className="size-4" />
        </Button>

        <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
          Your credentials are sent securely to the FixMate server for authentication.
        </p>

        <div className="mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            or
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() =>
            toast.info("Google sign-in is not connected", {
              description: "This button is a UI placeholder for a future phase.",
            })
          }
          className="mt-6 h-12 w-full rounded-full text-sm"
        >
          <FcGoogle className="size-5" />
          Continue with Google
          <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            UI only
          </span>
        </Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to FixMate?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </div>
  )
}
