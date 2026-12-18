export type MenuItemData = {
  id: number;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  groupLabel: string | null;
  isBestseller: boolean;
  isSoldOut: boolean;
};

export type MenuCategoryData = {
  id: string;
  label: string;
  imageKey: string;
  imageAlt: string;
  items: MenuItemData[];
};

export type PublicSettings = {
  announcement: string;
  hoursLabel: string;
  cafeOpen: boolean;
  acceptingOrders: boolean;
};

export type OrderItemData = {
  name: string;
  price: number;
  quantity: number;
};

export type OrderData = {
  id: number;
  code: string;
  customerName: string;
  customerPhone: string;
  pickupTime: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  total: number;
  note: string;
  createdAt: string;
  items: OrderItemData[];
};

export type BookingData = {
  id: number;
  code: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
  status: string;
  note: string;
  createdAt: string;
};

export type CustomerData = {
  name: string;
  phone: string;
  orders: number;
  bookings: number;
  spent: number;
  lastSeen: string;
};

export type DashboardData = {
  today: string;
  ordersToday: number;
  bookingsToday: number;
  revenueToday: number;
  pendingBookings: number;
  newOrders: number;
  popularItems: { name: string; quantity: number }[];
  recentOrders: OrderData[];
  upcomingBookings: BookingData[];
};

export const ORDER_STATUSES = ["new", "preparing", "ready", "done", "cancelled"] as const;
export const BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "no_show"] as const;
