import { createServerFn } from "@tanstack/react-start";
import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { z } from "zod";

import { seedMenu, seedSettings } from "@/content/menu-seed";
import { indoreToday, makeCode, slotHasCapacity, validateBooking } from "@/lib/booking";
import { clampQuantity } from "@/lib/cart-math";
import type {
  BookingData,
  CustomerData,
  DashboardData,
  MenuCategoryData,
  OrderData,
  PublicSettings,
} from "@/lib/types";
import type { Db } from "@/server/db.server";
import * as schema from "@/server/schema";

// Server-only modules are loaded lazily inside handlers so the client bundle
// never imports them. Only src/server/db.server.ts touches cloudflare:workers.
const loadDb = () => import("@/server/db.server");
const loadAuth = () => import("@/server/auth.server");

// Server functions are the only bridge between the browser and D1. Handlers
// run in the Worker; the client bundle only keeps the call stubs.

function fallbackMenu(): MenuCategoryData[] {
  let id = 1;
  return seedMenu.map((category) => ({
    id: category.id,
    label: category.label,
    imageKey: category.imageKey,
    imageAlt: category.imageAlt,
    items: category.items.map((item) => ({
      id: id++,
      categoryId: category.id,
      name: item.name,
      description: item.detail,
      price: item.price,
      groupLabel: item.group,
      isBestseller: item.bestseller,
      isSoldOut: false,
    })),
  }));
}

async function readMenu(db: Db): Promise<MenuCategoryData[]> {
  const { ensureSeeded, listCategories } = await loadDb();
  await ensureSeeded(db);
  const [categoryRows, itemRows] = await Promise.all([
    listCategories(db),
    db.select().from(schema.menuItems).orderBy(asc(schema.menuItems.sortOrder)),
  ]);
  return categoryRows.map((category) => ({
    id: category.id,
    label: category.label,
    imageKey: category.imageKey,
    imageAlt: category.imageAlt,
    items: itemRows
      .filter((item) => item.categoryId === category.id)
      .map((item) => ({
        id: item.id,
        categoryId: item.categoryId,
        name: item.name,
        description: item.description,
        price: item.price,
        groupLabel: item.groupLabel,
        isBestseller: item.isBestseller === 1,
        isSoldOut: item.isSoldOut === 1,
      })),
  }));
}

export const getMenu = createServerFn({ method: "GET" }).handler(
  async (): Promise<MenuCategoryData[]> => {
    try {
      const { getDb } = await loadDb();
      return await readMenu(getDb());
    } catch (error) {
      console.error("getMenu fell back to seed data", error);
      return fallbackMenu();
    }
  },
);

export const getPublicSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicSettings> => {
    const { ensureSeeded, getDb, getSettingsMap, toPublicSettings } = await loadDb();
    try {
      const db = getDb();
      await ensureSeeded(db);
      return toPublicSettings(await getSettingsMap(db));
    } catch (error) {
      console.error("getPublicSettings fell back to defaults", error);
      return toPublicSettings({ ...seedSettings });
    }
  },
);

const orderInput = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: z.string().trim().min(8).max(20),
  pickupTime: z.string().trim().min(3).max(40),
  paymentMethod: z.enum(["counter", "upi"]),
  note: z.string().trim().max(300).default(""),
  lines: z
    .array(z.object({ itemId: z.number().int().positive(), quantity: z.number().int() }))
    .min(1)
    .max(50),
});

export const createOrder = createServerFn({ method: "POST" })
  .validator(orderInput)
  .handler(async ({ data }): Promise<{ code: string; total: number }> => {
    const { ensureSeeded, getDb, getSettingsMap, nowIso, runBatch, toPublicSettings } =
      await loadDb();
    const db = getDb();
    await ensureSeeded(db);
    const settings = toPublicSettings(await getSettingsMap(db));
    if (!settings.cafeOpen || !settings.acceptingOrders) {
      throw new Error("The cafe is not accepting pickup orders right now.");
    }
    const ids = [...new Set(data.lines.map((line) => line.itemId))];
    const items = await db.select().from(schema.menuItems).where(inArray(schema.menuItems.id, ids));
    const byId = new Map(items.map((item) => [item.id, item]));
    const lines = data.lines.map((line) => {
      const item = byId.get(line.itemId);
      if (!item) throw new Error("One item in your cart is no longer on the menu.");
      if (item.isSoldOut === 1) throw new Error(`${item.name} just sold out. Please remove it.`);
      return { item, quantity: clampQuantity(line.quantity) };
    });
    const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
    const code = makeCode("PP");
    const now = nowIso();
    const inserted = await db
      .insert(schema.orders)
      .values({
        code,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        pickupTime: data.pickupTime,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === "upi" ? "paid_simulated" : "pending",
        status: "new",
        subtotal: total,
        total,
        note: data.note,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: schema.orders.id });
    const orderId = inserted[0]?.id;
    if (!orderId) throw new Error("Could not place the order. Please try again.");
    await runBatch(
      db,
      lines.map((line) =>
        db.insert(schema.orderItems).values({
          orderId,
          menuItemId: line.item.id,
          nameSnapshot: line.item.name,
          priceSnapshot: line.item.price,
          quantity: line.quantity,
        }),
      ),
    );
    return { code, total };
  });

async function readOrder(db: Db, code: string): Promise<OrderData | null> {
  const rows = await db.select().from(schema.orders).where(eq(schema.orders.code, code));
  const order = rows[0];
  if (!order) return null;
  const items = await db
    .select()
    .from(schema.orderItems)
    .where(eq(schema.orderItems.orderId, order.id))
    .orderBy(asc(schema.orderItems.id));
  return {
    id: order.id,
    code: order.code,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    pickupTime: order.pickupTime,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    subtotal: order.subtotal,
    total: order.total,
    note: order.note,
    createdAt: order.createdAt,
    items: items.map((item) => ({
      name: item.nameSnapshot,
      price: item.priceSnapshot,
      quantity: item.quantity,
    })),
  };
}

export const getOrderByCode = createServerFn({ method: "GET" })
  .validator(z.object({ code: z.string().trim().min(4).max(30) }))
  .handler(async ({ data }): Promise<OrderData | null> => {
    const { ensureSeeded, getDb } = await loadDb();
    const db = getDb();
    await ensureSeeded(db);
    return readOrder(db, data.code.toUpperCase());
  });

const bookingInput = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  date: z.string(),
  time: z.string(),
  guests: z.number().int(),
  seating: z.string(),
  note: z.string().trim().max(300).default(""),
});

export const createBooking = createServerFn({ method: "POST" })
  .validator(bookingInput)
  .handler(async ({ data }): Promise<{ code: string }> => {
    const problem = validateBooking(data);
    if (problem) throw new Error(problem);
    const { ensureSeeded, getDb, getSettingsMap, nowIso, toPublicSettings } = await loadDb();
    const db = getDb();
    await ensureSeeded(db);
    const settings = toPublicSettings(await getSettingsMap(db));
    if (!settings.cafeOpen) throw new Error("The cafe is closed for bookings right now.");
    const existing = await db
      .select({ guests: schema.bookings.guests, status: schema.bookings.status })
      .from(schema.bookings)
      .where(
        and(
          eq(schema.bookings.date, data.date),
          eq(schema.bookings.time, data.time),
          eq(schema.bookings.seating, data.seating),
        ),
      );
    const booked = existing
      .filter((row) => row.status === "pending" || row.status === "confirmed")
      .reduce((sum, row) => sum + row.guests, 0);
    if (!slotHasCapacity(data.seating, booked, data.guests)) {
      throw new Error("That seating area is full at this time. Try another time or area.");
    }
    const code = makeCode("BK");
    await db.insert(schema.bookings).values({
      code,
      name: data.name,
      phone: data.phone,
      date: data.date,
      time: data.time,
      guests: data.guests,
      seating: data.seating,
      status: "pending",
      note: data.note,
      createdAt: nowIso(),
    });
    return { code };
  });

// Admin

export const getAdminSession = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ user: string } | null> => {
    const { currentAdmin } = await loadAuth();
    const session = await currentAdmin();
    return session ? { user: session.user } : null;
  },
);

export const adminLogin = createServerFn({ method: "POST" })
  .validator(z.object({ user: z.string().max(80), password: z.string().max(200) }))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { loginAdmin } = await loadAuth();
    return { ok: await loginAdmin(data.user.trim(), data.password) };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: boolean }> => {
    const { logoutAdmin } = await loadAuth();
    logoutAdmin();
    return { ok: true };
  },
);

function toBookingData(row: typeof schema.bookings.$inferSelect): BookingData {
  return { ...row };
}

export const getDashboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardData> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb } = await loadDb();
    await requireAdmin();
    const db = getDb();
    await ensureSeeded(db);
    const today = indoreToday();
    const dayStartUtc = new Date(`${today}T00:00:00+05:30`).toISOString();
    const [orderRows, bookingRows, popular] = await Promise.all([
      db
        .select()
        .from(schema.orders)
        .where(gte(schema.orders.createdAt, dayStartUtc))
        .orderBy(desc(schema.orders.createdAt)),
      db
        .select()
        .from(schema.bookings)
        .where(gte(schema.bookings.date, today))
        .orderBy(asc(schema.bookings.date), asc(schema.bookings.time)),
      db
        .select({
          name: schema.orderItems.nameSnapshot,
          quantity: sql<number>`sum(${schema.orderItems.quantity})`,
        })
        .from(schema.orderItems)
        .groupBy(schema.orderItems.nameSnapshot)
        .orderBy(desc(sql`sum(${schema.orderItems.quantity})`))
        .limit(5),
    ]);
    const recentOrders: OrderData[] = [];
    for (const order of orderRows.slice(0, 6)) {
      const full = await readOrder(db, order.code);
      if (full) recentOrders.push(full);
    }
    return {
      today,
      ordersToday: orderRows.filter((o) => o.status !== "cancelled").length,
      bookingsToday: bookingRows.filter((b) => b.date === today && b.status !== "cancelled").length,
      revenueToday: orderRows
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + o.total, 0),
      pendingBookings: bookingRows.filter((b) => b.status === "pending").length,
      newOrders: orderRows.filter((o) => o.status === "new").length,
      popularItems: popular.map((row) => ({ name: row.name, quantity: Number(row.quantity) })),
      recentOrders,
      upcomingBookings: bookingRows.slice(0, 8).map(toBookingData),
    };
  },
);

export const getAdminMenu = createServerFn({ method: "GET" }).handler(
  async (): Promise<MenuCategoryData[]> => {
    const { requireAdmin } = await loadAuth();
    const { getDb } = await loadDb();
    await requireAdmin();
    return readMenu(getDb());
  },
);

export const updateMenuItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int().positive(),
      price: z.number().int().min(0).max(100000).optional(),
      isSoldOut: z.boolean().optional(),
      isBestseller: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    const patch: Partial<typeof schema.menuItems.$inferInsert> = {};
    if (data.price !== undefined) patch.price = data.price;
    if (data.isSoldOut !== undefined) patch.isSoldOut = data.isSoldOut ? 1 : 0;
    if (data.isBestseller !== undefined) patch.isBestseller = data.isBestseller ? 1 : 0;
    if (Object.keys(patch).length > 0) {
      await db.update(schema.menuItems).set(patch).where(eq(schema.menuItems.id, data.id));
    }
    return { ok: true };
  });

export const addMenuItem = createServerFn({ method: "POST" })
  .validator(
    z.object({
      categoryId: z.string().min(1),
      name: z.string().trim().min(2).max(120),
      description: z.string().trim().max(300).default(""),
      price: z.number().int().min(0).max(100000),
      groupLabel: z.string().trim().max(80).default(""),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    const maxRows = await db
      .select({ value: sql<number>`coalesce(max(${schema.menuItems.sortOrder}), 0)` })
      .from(schema.menuItems);
    await db.insert(schema.menuItems).values({
      categoryId: data.categoryId,
      name: data.name,
      description: data.description || null,
      price: data.price,
      groupLabel: data.groupLabel || null,
      isBestseller: 0,
      isSoldOut: 0,
      sortOrder: Number(maxRows[0]?.value ?? 0) + 1,
    });
    return { ok: true };
  });

export const deleteMenuItem = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { getDb, nowIso } = await loadDb();
    await requireAdmin();
    await getDb().delete(schema.menuItems).where(eq(schema.menuItems.id, data.id));
    return { ok: true };
  });

export const getAdminOrders = createServerFn({ method: "GET" }).handler(
  async (): Promise<OrderData[]> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    await ensureSeeded(db);
    const rows = await db
      .select({ code: schema.orders.code })
      .from(schema.orders)
      .orderBy(desc(schema.orders.createdAt))
      .limit(100);
    const orders: OrderData[] = [];
    for (const row of rows) {
      const order = await readOrder(db, row.code);
      if (order) orders.push(order);
    }
    return orders;
  },
);

export const updateOrderStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int().positive(),
      status: z.enum(["new", "preparing", "ready", "done", "cancelled"]),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { getDb, nowIso } = await loadDb();
    await requireAdmin();
    await getDb()
      .update(schema.orders)
      .set({ status: data.status, updatedAt: nowIso() })
      .where(eq(schema.orders.id, data.id));
    return { ok: true };
  });

export const getAdminBookings = createServerFn({ method: "GET" }).handler(
  async (): Promise<BookingData[]> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    await ensureSeeded(db);
    const rows = await db
      .select()
      .from(schema.bookings)
      .orderBy(desc(schema.bookings.date), asc(schema.bookings.time))
      .limit(100);
    return rows.map(toBookingData);
  },
);

export const updateBookingStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int().positive(),
      status: z.enum(["pending", "confirmed", "cancelled", "no_show"]),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { getDb, nowIso } = await loadDb();
    await requireAdmin();
    await getDb()
      .update(schema.bookings)
      .set({ status: data.status })
      .where(eq(schema.bookings.id, data.id));
    return { ok: true };
  });

export const getAdminCustomers = createServerFn({ method: "GET" }).handler(
  async (): Promise<CustomerData[]> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    await ensureSeeded(db);
    const [orderRows, bookingRows] = await Promise.all([
      db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)),
      db.select().from(schema.bookings).orderBy(desc(schema.bookings.createdAt)),
    ]);
    const byPhone = new Map<string, CustomerData>();
    const touch = (name: string, phone: string, at: string) => {
      const existing = byPhone.get(phone);
      if (existing) {
        if (at > existing.lastSeen) existing.lastSeen = at;
        return existing;
      }
      const created: CustomerData = {
        name,
        phone,
        orders: 0,
        bookings: 0,
        spent: 0,
        lastSeen: at,
      };
      byPhone.set(phone, created);
      return created;
    };
    for (const order of orderRows) {
      const customer = touch(order.customerName, order.customerPhone, order.createdAt);
      customer.orders += 1;
      if (order.status !== "cancelled") customer.spent += order.total;
    }
    for (const booking of bookingRows) {
      const customer = touch(booking.name, booking.phone, booking.createdAt);
      customer.bookings += 1;
    }
    return [...byPhone.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
  },
);

export const getAdminSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicSettings> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    await ensureSeeded(db);
    return toPublicSettings(await getSettingsMap(db));
  },
);

export const updateSettings = createServerFn({ method: "POST" })
  .validator(
    z.object({
      announcement: z.string().trim().max(200),
      hoursLabel: z.string().trim().min(3).max(60),
      cafeOpen: z.boolean(),
      acceptingOrders: z.boolean(),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { ensureSeeded, getDb, getSettingsMap, nowIso, setSetting, toPublicSettings } =
      await loadDb();
    await requireAdmin();
    const db = getDb();
    await setSetting(db, "announcement", data.announcement);
    await setSetting(db, "hours_label", data.hoursLabel);
    await setSetting(db, "cafe_open", String(data.cafeOpen));
    await setSetting(db, "accepting_orders", String(data.acceptingOrders));
    return { ok: true };
  });

export const resetDemo = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: boolean }> => {
    const { requireAdmin } = await loadAuth();
    const { getDb, resetDemoData } = await loadDb();
    await requireAdmin();
    await resetDemoData(getDb());
    return { ok: true };
  },
);
