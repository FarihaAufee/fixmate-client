"use client"

import type { FormEvent } from "react"
import { useEffect, useMemo, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, Save, UserRound } from "lucide-react"
import { toast } from "sonner"

import { ApiStatePanel } from "@/components/common/api-state-panel"
import { ImageUploadField } from "@/components/common/image-upload-field"
import { RetryButton } from "@/components/common/retry-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import type { ApiError } from "@/lib/api/client"
import { fetchProfile, updateProfile, type ProfileUpdateInput } from "@/lib/api/profile"
import type { User } from "@/lib/api/types"
import { useAuthSession } from "@/lib/auth-session"

const LIMITS = {
  name: 120,
  phone: 40,
  area: 160,
  bio: 1000,
  image: 2048,
} as const

type FieldName = "name" | "phone" | "area" | "bio" | "image"
type Values = Record<FieldName, string>
type Errors = Partial<Record<FieldName, string>>

function isHttpUrl(value: string) {
  if (!/^https?:\/\//i.test(value)) return false
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

function toValues(user: User): Values {
  return {
    name: user.name ?? "",
    phone: user.phone ?? "",
    area: user.area ?? "",
    bio: user.bio ?? "",
    image: user.image ?? "",
  }
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function validate(values: Values): Errors {
  const errors: Errors = {}
  const name = values.name.trim()
  const phone = values.phone.trim()
  const area = values.area.trim()
  const bio = values.bio.trim()
  const image = values.image.trim()

  if (!name) {
    errors.name = "Name is required."
  } else if (name.length > LIMITS.name) {
    errors.name = `Name must be ${LIMITS.name} characters or fewer.`
  }

  if (phone.length > LIMITS.phone) {
    errors.phone = `Phone must be ${LIMITS.phone} characters or fewer.`
  } else if (phone && !/^[+()\-\s.0-9]{6,}$/.test(phone)) {
    errors.phone = "Enter a valid phone number."
  }

  if (area.length > LIMITS.area) {
    errors.area = `Area must be ${LIMITS.area} characters or fewer.`
  }

  if (bio.length > LIMITS.bio) {
    errors.bio = `Bio must be ${LIMITS.bio} characters or fewer.`
  }

  if (image) {
    if (image.length > LIMITS.image) {
      errors.image = `Image must be ${LIMITS.image} characters or fewer.`
    } else if (!isHttpUrl(image)) {
      errors.image = "Upload a valid image or remove it."
    }
  }

  return errors
}

function FormSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  )
}

export function ProfileForm() {
  const { refetch } = useAuthSession()
  const [profile, setProfile] = useState<User | null>(null)
  const [values, setValues] = useState<Values | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<ApiError | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [isSaving, setIsSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let cancelled = false

    fetchProfile().then((result) => {
      if (cancelled) return

      if (!result.ok) {
        setLoadError(result.error)
        setIsLoading(false)
        return
      }

      setProfile(result.data)
      setValues(toValues(result.data))
      setIsLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const previewImage = useMemo(() => {
    const value = values?.image.trim() ?? ""
    return isHttpUrl(value) ? value : null
  }, [values])

  function reload() {
    setIsLoading(true)
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function updateField(field: FieldName, value: string) {
    setValues((current) => (current ? { ...current, [field]: value } : current))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setSaved(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!values) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    setSaved(false)
    setSubmitError(null)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const input: ProfileUpdateInput = {
      name: values.name.trim(),
      phone: values.phone.trim() || null,
      area: values.area.trim() || null,
      bio: values.bio.trim() || null,
      image: values.image.trim() || null,
    }

    setIsSaving(true)

    try {
      const result = await updateProfile(input)

      if (!result.ok) {
        setSubmitError(result.error.message)
        toast.error("Profile could not be saved", {
          description: result.error.message,
        })
        return
      }

      setProfile(result.data)
      setValues(toValues(result.data))
      setSaved(true)
      toast.success("Profile updated", {
        description: "Your changes have been saved.",
      })
      await refetch()
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <FormSkeleton />
  }

  if (loadError || !profile || !values) {
    return (
      <ApiStatePanel
        tone={loadError?.code === "API_URL_MISSING" ? "unavailable" : "error"}
        title="Profile unavailable"
        description={loadError?.message ?? "Your profile could not be loaded."}
        action={<RetryButton onRetry={reload} />}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <Avatar size="lg" className="size-16 after:rounded-full">
          {previewImage ? <AvatarImage src={previewImage} alt={values.name || "Profile"} /> : null}
          <AvatarFallback className="bg-mint text-lg font-bold text-primary">
            {initials(values.name) || <UserRound className="size-5" />}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-heading text-lg font-bold text-foreground">
            {profile.name || "Your profile"}
          </p>
          <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
        </div>
        <Badge
          variant="outline"
          className="ml-auto border-primary/20 bg-mint/50 capitalize text-primary"
        >
          {profile.role}
        </Badge>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="profile-name" className="text-foreground">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="profile-name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              maxLength={LIMITS.name}
              aria-invalid={Boolean(errors.name)}
              className="mt-2 h-11 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
              placeholder="Your full name"
            />
            {errors.name ? (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.name}</p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="profile-phone" className="text-foreground">
              Phone
            </Label>
            <Input
              id="profile-phone"
              type="tel"
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              maxLength={LIMITS.phone}
              aria-invalid={Boolean(errors.phone)}
              className="mt-2 h-11 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
              placeholder="+1 555 000 1234"
            />
            {errors.phone ? (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.phone}</p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="profile-area" className="text-foreground">
              Service area
            </Label>
            <Input
              id="profile-area"
              value={values.area}
              onChange={(event) => updateField("area", event.target.value)}
              maxLength={LIMITS.area}
              aria-invalid={Boolean(errors.area)}
              className="mt-2 h-11 rounded-xl border-input bg-white px-3 text-sm shadow-sm"
              placeholder="City or neighborhood"
            />
            {errors.area ? (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.area}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="profile-bio" className="text-foreground">
                Bio
              </Label>
              <span className="text-xs text-muted-foreground">
                {values.bio.length}/{LIMITS.bio}
              </span>
            </div>
            <Textarea
              id="profile-bio"
              value={values.bio}
              onChange={(event) => updateField("bio", event.target.value)}
              maxLength={LIMITS.bio}
              aria-invalid={Boolean(errors.bio)}
              rows={4}
              className="mt-2 rounded-xl border-input bg-white px-3 py-2 text-sm shadow-sm"
              placeholder="Tell customers or technicians a little about yourself."
            />
            {errors.bio ? (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.bio}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              id="profile-image"
              label="Profile image"
              purpose="profile"
              value={values.image}
              onChange={(url) => updateField("image", url)}
              error={errors.image}
              hint="Upload a photo to personalize your account."
              variant="avatar"
              showPreview={false}
            />
          </div>
        </div>

        {submitError ? (
          <div
            role="alert"
            className="mt-5 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {submitError}
          </div>
        ) : null}

        {saved ? (
          <div
            role="status"
            className="mt-5 flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            Your profile is up to date.
          </div>
        ) : null}

        <div className="mt-6 flex justify-end">
          <Button
            type="submit"
            disabled={isSaving}
            className="h-11 rounded-full px-5 text-sm"
          >
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}
