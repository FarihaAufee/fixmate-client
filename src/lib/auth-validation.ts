export const signUpRoles = ["customer", "technician"] as const

export type SignUpRole = (typeof signUpRoles)[number]

export type SignInValues = {
  email: string
  password: string
}

export type SignUpValues = {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  role: SignUpRole | null
}

export type SignInErrors = Partial<Record<keyof SignInValues, string>>
export type SignUpErrors = Partial<Record<keyof SignUpValues, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isSignUpRole(value: string): value is SignUpRole {
  return value === "customer" || value === "technician"
}

function readString(formData: FormData, name: string, trim = true) {
  const value = formData.get(name)

  if (typeof value !== "string") {
    return ""
  }

  return trim ? value.trim() : value
}

export function getSignInValues(formData: FormData): SignInValues {
  return {
    email: readString(formData, "email"),
    password: readString(formData, "password", false),
  }
}

export function getSignUpValues(formData: FormData): SignUpValues {
  const roleValue = formData.get("role")

  return {
    fullName: readString(formData, "fullName"),
    email: readString(formData, "email"),
    password: readString(formData, "password", false),
    confirmPassword: readString(formData, "confirmPassword", false),
    role:
      typeof roleValue === "string" && isSignUpRole(roleValue) ? roleValue : null,
  }
}

export function validateEmail(email: string) {
  if (!email) {
    return "Email is required."
  }

  if (!emailPattern.test(email)) {
    return "Enter a valid email address."
  }

  return undefined
}

export function validatePassword(password: string) {
  if (!password) {
    return "Password is required."
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters."
  }

  if (password.length > 128) {
    return "Password must be at most 128 characters."
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter."
  }

  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter."
  }

  return undefined
}

export function validateSignIn(values: SignInValues): SignInErrors {
  const errors: SignInErrors = {}
  const emailError = validateEmail(values.email)

  if (emailError) {
    errors.email = emailError
  }

  if (!values.password) {
    errors.password = "Password is required."
  }

  return errors
}

export function validateSignUp(values: SignUpValues): SignUpErrors {
  const errors: SignUpErrors = {}

  if (!values.fullName) {
    errors.fullName = "Full name is required."
  }

  const emailError = validateEmail(values.email)

  if (emailError) {
    errors.email = emailError
  }

  const passwordError = validatePassword(values.password)

  if (passwordError) {
    errors.password = passwordError
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm password is required."
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match."
  }

  if (!values.role) {
    errors.role = "Select Customer or Technician."
  }

  return errors
}

export function hasValidationErrors(errors: object) {
  return Object.values(errors).some(
    (value) => typeof value === "string" && value.length > 0
  )
}
