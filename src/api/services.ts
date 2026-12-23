import apiClient from "./axios";

export const authApi = {
  login: (email: string, password: string) => apiClient.post("/auth/login", { email, password }),
  register: (payload: Record<string, unknown>) => apiClient.post("/auth/register", payload),
  sendOtp: (phone: string) => apiClient.post("/auth/otp/send", { phone }),
  verifyOtp: (phone: string, otp: string) => apiClient.post("/auth/otp/verify", { phone, otp }),
  me: () => apiClient.get("/auth/me"),
};

export const adminApi = {
  dashboard: () => apiClient.get("/admin/dashboard"),
  auditLogs: () => apiClient.get("/admin/audit-logs"),
  clearCache: () => apiClient.post("/admin/cache/clear"),
};

export const usersApi = {
  list: () => apiClient.get("/users"),
  updateMe: (payload: Record<string, unknown>) => apiClient.patch("/users/me", payload),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.patch("/users/me/password", { currentPassword, newPassword }),
  updateStatus: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch(`/users/${id}/status`, payload),
};

export const venuesApi = {
  list: (params?: Record<string, string>) => apiClient.get("/venues", { params }),
  get: (id: string) => apiClient.get(`/venues/${id}`),
  slots: (id: string, params: { date: string; resourceName?: string }) =>
    apiClient.get(`/venues/${id}/slots`, { params }),
  create: (payload: Record<string, unknown>) => apiClient.post("/venues", payload),
  update: (id: string, payload: Record<string, unknown>) => apiClient.patch(`/venues/${id}`, payload),
  updateResources: (id: string, resources: unknown[]) =>
    apiClient.patch(`/venues/${id}/resources`, { resources }),
  updateSchedule: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch(`/venues/${id}/schedule`, payload),
  approve: (id: string, status: string) => apiClient.patch(`/venues/${id}/approve`, { status }),
  remove: (id: string) => apiClient.delete(`/venues/${id}`),
};

export const reviewsApi = {
  list: (targetType: string, targetId: string) =>
    apiClient.get("/reviews", { params: { targetType, targetId } }),
  create: (payload: { targetType: "venue" | "coach" | "product"; targetId: string; rating: number; comment: string }) =>
    apiClient.post("/reviews", payload),
  remove: (id: string) => apiClient.delete(`/reviews/${id}`),
};

export const uploadsApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/uploads", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const bookingsApi = {
  list: () => apiClient.get("/bookings"),
  create: (payload: Record<string, unknown>) => apiClient.post("/bookings", payload),
  updateStatus: (id: string, status: string, cancellationReason?: string) =>
    apiClient.patch(`/bookings/${id}/status`, { status, cancellationReason }),
};

export const coachesApi = {
  list: (params?: Record<string, string>) => apiClient.get("/coaches", { params }),
  createOrUpdate: (payload: Record<string, unknown>) => apiClient.post("/coaches", payload),
  sessions: () => apiClient.get("/coaches/sessions/list"),
  bookSession: (payload: Record<string, unknown>) => apiClient.post("/coaches/sessions", payload),
  updateSessionStatus: (id: string, status: string) =>
    apiClient.patch(`/coaches/sessions/${id}/status`, { status }),
};

export const eventsApi = {
  list: (params?: Record<string, string>) => apiClient.get("/events", { params }),
  create: (payload: Record<string, unknown>) => apiClient.post("/events", payload),
  register: (id: string, teamName?: string) => apiClient.post(`/events/${id}/register`, { teamName }),
  registrations: (id: string) => apiClient.get(`/events/${id}/registrations`),
  myRegistrations: () => apiClient.get("/events/registrations/me"),
  checkIn: (ticketCode: string) => apiClient.post(`/events/tickets/${ticketCode}/checkin`),
};

export const marketplaceApi = {
  products: (params?: Record<string, string>) => apiClient.get("/marketplace/products", { params }),
  createProduct: (payload: Record<string, unknown>) => apiClient.post("/marketplace/products", payload),
  cart: () => apiClient.get("/marketplace/cart"),
  addToCart: (productId: string, quantity = 1) =>
    apiClient.post("/marketplace/cart/items", { productId, quantity }),
  removeFromCart: (productId: string) => apiClient.delete(`/marketplace/cart/items/${productId}`),
  checkoutCart: (payload: { shippingAddress: string; phone: string; fulfillmentType?: string }) =>
    apiClient.post("/marketplace/cart/checkout", payload),
  orders: () => apiClient.get("/marketplace/orders"),
  createOrder: (payload: Record<string, unknown>) => apiClient.post("/marketplace/orders", payload),
  updateOrderStatus: (id: string, status: string) =>
    apiClient.patch(`/marketplace/orders/${id}/status`, { status }),
};

export const paymentsApi = {
  list: () => apiClient.get("/payments"),
  initiate: (payload: Record<string, unknown>) => apiClient.post("/payments/initiate", payload),
  verify: (id: string) => apiClient.post(`/payments/${id}/verify`),
  refunds: () => apiClient.get("/payments/refunds"),
  requestRefund: (id: string, reason: string, amount?: number) =>
    apiClient.post(`/payments/${id}/refund`, { reason, amount }),
  updateRefundStatus: (id: string, status: "completed" | "rejected") =>
    apiClient.patch(`/payments/refunds/${id}/status`, { status }),
  settlements: () => apiClient.get("/payments/settlements"),
  generateSettlements: () => apiClient.post("/payments/settlements/generate"),
  payoutSettlement: (id: string) => apiClient.patch(`/payments/settlements/${id}/payout`, {}),
};

export const notificationsApi = {
  list: () => apiClient.get("/notifications"),
  unreadCount: () => apiClient.get("/notifications/unread-count"),
  markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
  markAllRead: () => apiClient.patch("/notifications/read-all"),
};
