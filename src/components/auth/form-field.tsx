"use client"

import type { ChangeEventHandler } from "react"
import { useState } from "react"
import { AlertCircle, Eye, EyeOff } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FieldErrorProps = {
  id: string
  message?: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null
  }

  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-xs font-medium leading-5 text-destructive"
    >
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  )
}

type TextFieldProps = {
  id: string
  name: string
  label: string
  type?: "text" | "email"
  autoComplete?: string
  placeholder?: string
  hint?: string
  error?: string
  required?: boolean
  onChange?: ChangeEventHandler<HTMLInputElement>
}

export function TextField({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  placeholder,
  hint,
  error,
  required = true,
  onChange,
}: TextFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const showHint = Boolean(hint && !error)
  const describedBy = [error ? errorId : null, showHint ? hintId : null]
    .filter(Boolean)
    .join(" ")

  return (
    <div>
      <Label htmlFor={id} className="text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        ) : null}
      </Label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "mt-2 h-12 rounded-xl border-input bg-white px-4 text-sm shadow-sm",
          error && "border-destructive/60"
        )}
      />
      {showHint ? (
        <p id={hintId} className="mt-2 text-xs leading-5 text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  )
}

type PasswordFieldProps = {
  id: string
  name: string
  label: string
  autoComplete?: string
  placeholder?: string
  hint?: string
  error?: string
  required?: boolean
  onChange?: ChangeEventHandler<HTMLInputElement>
}

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  placeholder,
  hint,
  error,
  required = true,
  onChange,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const showHint = Boolean(hint && !error)
  const describedBy = [error ? errorId : null, showHint ? hintId : null]
    .filter(Boolean)
    .join(" ")

  return (
    <div>
      <Label htmlFor={id} className="text-foreground">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-destructive">
            *
          </span>
        ) : null}
      </Label>
      <div className="relative mt-2">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={cn(
            "h-12 rounded-xl border-input bg-white px-4 pr-12 text-sm shadow-sm",
            error && "border-destructive/60"
          )}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-1 right-1 flex w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {showHint ? (
        <p id={hintId} className="mt-2 text-xs leading-5 text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
