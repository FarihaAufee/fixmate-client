import type { LucideIcon } from "lucide-react"
import {
  BadgeCheck,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TimerReset,
  Wrench,
} from "lucide-react"

export type StepItem = {
  title: string
  description: string
  icon: LucideIcon
}

export type FeatureItem = {
  title: string
  description: string
  icon: LucideIcon
}

export const howItWorksSteps: StepItem[] = [
  {
    title: "Find a Service",
    description:
      "Browse repair categories and choose the service that matches your issue.",
    icon: Smartphone,
  },
  {
    title: "Send a Request",
    description:
      "Share your device or appliance details to connect with the right technician.",
    icon: TimerReset,
  },
  {
    title: "Get Your Device Repaired",
    description:
      "A verified professional arrives, diagnoses the issue and completes the repair.",
    icon: Wrench,
  },
  {
    title: "Pay After Completion",
    description:
      "Review the work and pay only after the service is successfully completed.",
    icon: CreditCard,
  },
]

export const whyChooseFeatures: FeatureItem[] = [
  {
    title: "Verified Professionals",
    description:
      "Every technician is screened so you can book with confidence and safety.",
    icon: BadgeCheck,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear estimates and upfront service details help you avoid surprises.",
    icon: ShieldCheck,
  },
  {
    title: "Real-time Job Tracking",
    description:
      "Stay informed from request to completion with clear service progress updates.",
    icon: TimerReset,
  },
  {
    title: "Secure Payments",
    description:
      "A trusted payment flow designed to keep your transaction smooth and protected.",
    icon: CreditCard,
  },
  {
    title: "Pay After Completion",
    description:
      "Only release payment once the repair is done to your satisfaction.",
    icon: Sparkles,
  },
]
