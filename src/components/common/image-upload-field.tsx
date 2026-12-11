"use client"

import type { ChangeEvent } from "react"
import { useRef, useState } from "react"
import Image from "next/image"
import { AlertCircle, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  IMAGE_UPLOAD_ACCEPT,
  MAX_IMAGE_UPLOAD_BYTES,
  uploadImage,
  validateImageFile,
  type ImageUploadPurpose,
} from "@/lib/api/uploads"
import { cn } from "@/lib/utils"

type ImageUploadFieldProps = {
  id: string
  label: string
  purpose: ImageUploadPurpose
  value: string
  onChange: (url: string) => void
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  variant?: "avatar" | "cover"
  showPreview?: boolean
  className?: string
}

const maxSizeLabel = `${Math.round(MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024))} MB`

export function ImageUploadField({
  id,
  label,
  purpose,
  value,
  onChange,
  error,
  hint,
  required = false,
  disabled = false,
  variant = "cover",
  showPreview = true,
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [brokenValue, setBrokenValue] = useState<string | null>(null)

  const fileInputId = `${id}-file`
  const showImage = Boolean(value) && brokenValue !== value
  const displayError = error ?? uploadError
  const isDisabled = disabled || isUploading

  function openPicker() {
    if (isDisabled) return
    inputRef.current?.click()
  }

  function handleRemove() {
    if (isDisabled) return
    setUploadError(null)
    onChange("")
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    const clientError = validateImageFile(file)

    if (clientError) {
      setUploadError(clientError)
      toast.error("Image could not be used", { description: clientError })
      return
    }

    setUploadError(null)
    setIsUploading(true)

    try {
      const result = await uploadImage({ file, purpose })

      if (!result.ok) {
        setUploadError(result.error.message)
        toast.error("Image upload failed", {
          description: result.error.message,
        })
        return
      }

      onChange(result.data.url)
      toast.success("Image uploaded", {
        description: `${result.data.filename || file.name} is ready. Save the form to keep it.`,
      })
    } finally {
      setIsUploading(false)
    }
  }

  const preview = (
    <div
      className={cn(
        "relative overflow-hidden border border-border/70 bg-muted",
        variant === "avatar"
          ? "size-20 shrink-0 rounded-full"
          : "aspect-[16/10] w-full max-w-xs rounded-xl"
      )}
    >
      {showImage ? (
        <Image
          src={value}
          alt={`${label} preview`}
          fill
          unoptimized
          sizes={variant === "avatar" ? "80px" : "(max-width: 640px) 80vw, 320px"}
          className="object-cover"
          onError={() => setBrokenValue(value)}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-muted-foreground">
          {variant === "avatar" ? (
            <ImagePlus className="size-6" />
          ) : (
            <span className="flex flex-col items-center gap-1.5 px-4 text-center">
              <ImagePlus className="size-7" />
              <span className="text-xs font-medium">No image selected</span>
            </span>
          )}
        </span>
      )}
    </div>
  )

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={fileInputId} className="text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        ) : null}
      </Label>

      <div
        className={cn(
          "flex gap-3",
          variant === "avatar" ? "items-center" : "flex-col sm:flex-row sm:items-start"
        )}
      >
        {showPreview ? preview : null}

        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 rounded-full"
              disabled={isDisabled}
              onClick={openPicker}
            >
              {isUploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <UploadCloud className="size-3.5" />
              )}
              {isUploading ? "Uploading..." : value ? "Replace image" : "Upload image"}
            </Button>
            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 rounded-full text-muted-foreground"
                disabled={isDisabled}
                onClick={handleRemove}
              >
                <Trash2 className="size-3.5" />
                Remove
              </Button>
            ) : null}
          </div>

          <p className="text-xs leading-5 text-muted-foreground">
            JPEG, PNG, or WEBP up to {maxSizeLabel}.
          </p>
          {hint ? (
            <p className="text-xs leading-5 text-muted-foreground">{hint}</p>
          ) : null}
        </div>
      </div>

      <input
        id={fileInputId}
        ref={inputRef}
        type="file"
        accept={IMAGE_UPLOAD_ACCEPT}
        className="sr-only"
        disabled={isDisabled}
        onChange={handleFileChange}
      />

      {displayError ? (
        <p
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-red-600"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {displayError}
        </p>
      ) : null}
    </div>
  )
}
