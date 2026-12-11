import type { Metadata } from "next"

import { AuthGuestGuard } from "@/components/auth/auth-guest-guard"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a FixMate account as a customer or technician.",
}

export default function SignUpPage() {
  return (
    <AuthShell mode="sign-up">
      <AuthGuestGuard>
        <SignUpForm />
      </AuthGuestGuard>
    </AuthShell>
  )
}
