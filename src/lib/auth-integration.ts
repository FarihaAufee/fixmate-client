import type { User } from "@/lib/api/types"
import type { SignInValues, SignUpValues } from "@/lib/auth-validation"

export type AuthSession = {
  user: User
  expiresAt: string
}

export type AuthSubmissionResult =
  | { ok: true; user: User }
  | { ok: false; message: string }

export type AuthSubmitHandler<TValues> = (
  values: TValues
) => AuthSubmissionResult | Promise<AuthSubmissionResult>

export type AuthIntegrations = {
  signIn?: AuthSubmitHandler<SignInValues>
  signUp?: AuthSubmitHandler<SignUpValues>
}
