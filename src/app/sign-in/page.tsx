import type { Metadata } from "next"

import { AuthGuestGuard } from "@/components/auth/auth-guest-guard"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignInForm } from "@/components/auth/sign-in-form"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to continue with your FixMate account.",
}

export default function SignInPage() {
  return (
    <AuthShell mode="sign-in">
      <AuthGuestGuard>
        <SignInForm />
      </AuthGuestGuard>
    </AuthShell>
  )
}
