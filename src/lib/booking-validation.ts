export type BookingFormValues = {
  phone: string
  address: string
  problemDescription: string
  preferredDate: string
}

export type BookingFormErrors = Partial<Record<keyof BookingFormValues, string>>

export const bookingFieldLimits = {
  phone: 40,
  address: 500,
  problemDescription: 2000,
} as const

export function getBookingFormValues(formData: FormData): BookingFormValues {
  const read = (name: string) => {
    const value = formData.get(name)
    return typeof value === "string" ? value.trim() : ""
  }

  return {
    phone: read("phone"),
    address: read("address"),
    problemDescription: read("problemDescription"),
    preferredDate: read("preferredDate"),
  }
}

export function validateBookingForm(values: BookingFormValues): BookingFormErrors {
  const errors: BookingFormErrors = {}
  const phoneDigits = values.phone.replace(/\D/g, "")

  if (!values.phone) {
    errors.phone = "Phone number is required."
  } else if (!/^[+\d][\d\s().-]*$/.test(values.phone)) {
    errors.phone = "Use digits and standard phone characters only."
  } else if (phoneDigits.length < 7) {
    errors.phone = "Enter a phone number with at least 7 digits."
  } else if (values.phone.length > bookingFieldLimits.phone) {
    errors.phone = `Phone number must be at most ${bookingFieldLimits.phone} characters.`
  }

  if (!values.address) {
    errors.address = "Service address is required."
  } else if (values.address.length > bookingFieldLimits.address) {
    errors.address = `Address must be at most ${bookingFieldLimits.address} characters.`
  }

  if (!values.problemDescription) {
    errors.problemDescription = "Describe the problem you need help with."
  } else if (
    values.problemDescription.length > bookingFieldLimits.problemDescription
  ) {
    errors.problemDescription = `Problem description must be at most ${bookingFieldLimits.problemDescription} characters.`
  }

  if (!values.preferredDate) {
    errors.preferredDate = "Choose a preferred date."
  } else {
    const selected = new Date(`${values.preferredDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (Number.isNaN(selected.getTime())) {
      errors.preferredDate = "Choose a valid date."
    } else if (selected <= today) {
      errors.preferredDate = "Choose a date in the future."
    }
  }

  return errors
}

export function hasBookingErrors(errors: BookingFormErrors) {
  return Object.values(errors).some(Boolean)
}

export function toPreferredDateISO(value: string): string | null {
  const date = new Date(`${value}T12:00:00`)

  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}
