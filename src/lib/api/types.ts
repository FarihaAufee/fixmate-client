export type UserRole = "customer" | "technician" | "admin"

export const adminAssignableRoles = ["customer", "technician"] as const
export type AdminAssignableRole = (typeof adminAssignableRoles)[number]

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  phone?: string | null
  area?: string | null
  bio?: string | null
  image?: string | null
  emailVerified?: boolean
  createdAt?: string
  updatedAt?: string
}

export const paginationDefaults = {
  page: 1,
  limit: 20,
} as const

export interface PaginationMeta {
  page?: number
  limit?: number
  total?: number
  hasMore?: boolean
}

export interface PaginatedMeta {
  page: number
  limit: number
  total: number
  hasMore: boolean
}

export interface ListResponse<T> {
  data: T[]
  meta?: PaginationMeta
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginatedMeta
}

export type ApiEnvelope<T> =
  | { ok: true; data: T; meta?: PaginationMeta }
  | { ok: false; message: string; errors?: string[] }

export const serviceApprovalStatuses = ["pending", "approved", "rejected"] as const
export type ServiceApprovalStatus = (typeof serviceApprovalStatuses)[number]

export const serviceSorts = ["newest", "price-asc", "price-desc"] as const
export type ServiceSort = (typeof serviceSorts)[number]

export const serviceModes = ["Home Visit", "In Store"] as const
export type ServiceMode = (typeof serviceModes)[number]

export interface Service {
  id: string
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
  technicianName: string
  technicianEmail?: string
  approvalStatus: ServiceApprovalStatus
  isAvailable: boolean
  createdAt: string
}

export type ServiceListQuery = {
  q?: string
  category?: string | null
  location?: string | null
  minPrice?: number
  maxPrice?: number
  sort?: ServiceSort
  page?: number
  limit?: number
}

export interface TechnicianProfile {
  id?: string
  name: string
  role?: string | null
  expertise?: string | null
  experience?: string | null
  completedJobs?: string | null
  rating?: string | null
  verified?: boolean
  avatarUrl?: string | null
  area?: string | null
}

export interface ServiceRepairInformation {
  title: string
  description: string
}

export interface ServiceView {
  id: string
  title: string
  summary?: string | null
  description?: string | null
  category: string
  categoryId?: string
  serviceMode: string
  area: string
  startingPrice: number
  currency?: string
  image: string | null
  estimatedDuration?: string | null
  availabilityLabel?: string | null
  available: boolean
  status: ServiceApprovalStatus
  technicianName: string
  technician?: TechnicianProfile | null
  included?: string[]
  repairInformation?: ServiceRepairInformation[]
  createdAt?: string
  updatedAt?: string
}

export type AppService = ServiceView

export const bookingStatuses = [
  "requested",
  "accepted",
  "rejected",
  "in-progress",
  "completed",
  "cancelled",
] as const
export type BookingStatus = (typeof bookingStatuses)[number]

export const bookingPaymentStatuses = ["unpaid", "paid"] as const
export type BookingPaymentStatus = (typeof bookingPaymentStatuses)[number]

export const reviewStatuses = ["pending", "approved", "rejected"] as const
export type ReviewStatus = (typeof reviewStatuses)[number]

export interface BookingReview {
  rating: number
  review: string
  status: ReviewStatus
  submittedAt?: string | null
  moderatedAt?: string | null
}

export interface Booking {
  id: string
  serviceId: string
  serviceTitle: string
  serviceImage: string
  category: string
  basePrice: number
  technicianName: string
  technicianEmail: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  preferredDate: string
  problemDescription: string
  status: BookingStatus
  finalAmount?: number | null
  paymentStatus: BookingPaymentStatus
  review?: BookingReview | null
  createdAt?: string
  updatedAt?: string
}

export const paymentStatuses = ["paid"] as const
export type PaymentStatus = (typeof paymentStatuses)[number]

export interface Payment {
  id: string
  bookingId: string
  serviceTitle: string
  customerName: string
  customerEmail: string
  technicianName: string
  technicianEmail: string
  amount: number
  currency: string
  transactionId?: string | null
  stripeSessionId?: string
  paymentStatus: PaymentStatus
  paidAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface AdminUser {
  id: string
  name: string | null
  email: string
  role: UserRole
  phone?: string | null
  area?: string | null
  image?: string | null
  createdAt?: string | null
}

export interface AdminStats {
  users: {
    total: number
    byRole: Record<UserRole, number>
  }
  services: {
    total: number
    byApprovalStatus: Record<ServiceApprovalStatus, number>
  }
  bookings: {
    total: number
    byStatus: Record<BookingStatus, number>
  }
  payments: {
    total: number
    totalRevenue: number
    currency: string
  }
}

export interface Category {
  id: string
  name: string
  slug?: string
  description?: string | null
  icon?: string | null
  imageUrl?: string | null
  serviceCount?: number
  featured?: boolean
}

export interface Testimonial {
  id: string
  name: string
  role?: string | null
  location?: string | null
  rating: number
  review: string
  initials?: string | null
}

export interface PlatformStats {
  customers: number
  technicians: number
  completedBookings: number
  approvedServices: number
}

export interface PlatformStat {
  id: string
  label: string
  value: string
  detail: string
  icon?: string | null
}

export interface AdminReview {
  id: string
  bookingId: string
  serviceTitle: string
  category: string
  customerName: string
  rating: number
  review: string
  status: ReviewStatus
  submittedAt?: string | null
  moderatedAt?: string | null
  createdAt?: string | null
}

export function isServiceMode(value: string): value is ServiceMode {
  return (serviceModes as readonly string[]).includes(value)
}

export function isServiceSort(value: string): value is ServiceSort {
  return (serviceSorts as readonly string[]).includes(value)
}
