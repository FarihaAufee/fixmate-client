export const apiPaths = {
  health: "/health",
  profile: "/profile/me",
  services: "/services",
  service: (id: string) => `/services/${encodeURIComponent(id)}`,
  myServices: "/services/mine",
  adminServices: "/services/admin",
  approveService: (id: string) =>
    `/services/admin/${encodeURIComponent(id)}/approve`,
  rejectService: (id: string) =>
    `/services/admin/${encodeURIComponent(id)}/reject`,
  bookings: "/bookings",
  myBookings: "/bookings/mine",
  technicianBookings: "/bookings/technician",
  cancelBooking: (id: string) => `/bookings/${encodeURIComponent(id)}/cancel`,
  updateBookingStatus: (id: string) =>
    `/bookings/${encodeURIComponent(id)}/status`,
  submitBookingReview: (id: string) =>
    `/bookings/${encodeURIComponent(id)}/review`,
  myPayments: "/payments/mine",
  createCheckoutSession: "/payments/create-checkout-session",
  uploadImage: "/uploads/image",
  public: {
    stats: "/config/stats",
    testimonials: "/config/testimonials",
  },
  admin: {
    users: "/admin/users",
    userRole: (id: string) => `/admin/users/${encodeURIComponent(id)}/role`,
    stats: "/admin/stats",
    bookings: "/admin/bookings",
    transactions: "/admin/transactions",
    reviews: "/admin/reviews",
    approveReview: (id: string) => `/admin/reviews/${encodeURIComponent(id)}/approve`,
    rejectReview: (id: string) => `/admin/reviews/${encodeURIComponent(id)}/reject`,
  },
} as const
