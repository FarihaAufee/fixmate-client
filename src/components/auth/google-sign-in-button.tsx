"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { FcGoogle } from "react-icons/fc"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type GoogleSignInButtonProps = {
  callbackURL?: string
  errorCallbackURL: string
  className?: string
}

function toAbsoluteFrontendUrl(url: string) {
  if (typeof window === "undefined") return url

  try {
    return new URL(url, window.location.origin).toString()
  } catch {
    return url
  }
}

export function GoogleSignInButton({
  callbackURL = "/dashboard",
  errorCallbackURL,
  className,
}: GoogleSignInButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const hasShownError = useRef(false)

  useEffect(() => {
    if (hasShownError.current) return

    const params = new URLSearchParams(window.location.search)
    const error = params.get("error")

    if (!error) return

    hasShownError.current = true

    const description = params.get("error_description")
    toast.error("Google sign-in failed", {
      description:
        description || "We couldn't complete Google sign-in. Please try again.",
    })

    params.delete("error")
    params.delete("error_description")
    const query = params.toString()
    window.history.replaceState(
      null,
      "",
      `${errorCallbackURL}${query ? `?${query}` : ""}`
    )
  }, [errorCallbackURL])

  async function handleGoogleSignIn() {
    setIsLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: toAbsoluteFrontendUrl(callbackURL),
        errorCallbackURL: toAbsoluteFrontendUrl(errorCallbackURL),
      })

      if (error) {
        toast.error("Google sign-in failed", {
          description:
            error.message ||
            "We couldn't start Google sign-in. Please try again.",
        })
        setIsLoading(false)
      }
    } catch (error) {
      toast.error("Google sign-in failed", {
        description:
          error instanceof Error
            ? error.message
            : "We couldn't start Google sign-in. Please try again.",
      })
      setIsLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
      aria-busy={isLoading}
      className={cn("mt-6 h-12 w-full rounded-full text-sm", className)}
    >
      {isLoading ? (
        <Loader2 className="size-5 animate-spin" />
      ) : (
        <FcGoogle className="size-5" />
      )}
      {isLoading ? "Connecting to Google..." : "Continue with Google"}
    </Button>
  )
}
