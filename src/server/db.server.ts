import { env } from "cloudflare:workers";
import { asc, count, eq } from "drizzle-orm";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";

import { seedMenu, seedSettings } from "@/content/menu-seed";
import { indoreToday } from "@/lib/booking";
import { safeEqual } from "@/lib/session";
import type { PublicSettings } from "@/lib/types";

import * as schema from "./schema";

// This is the only module that imports `env` from cloudflare:workers.
export type Db = DrizzleD1Database<typeof schema>;

export function getEnv(): Env {
  return env as Env;
}

export function getDb(): Db {
  const binding = getEnv().DB;
  if (!binding) throw new Error("D1 binding DB is not configured.");
  return drizzle(binding, { schema });
}

export function nowIso(): string {
  return new Date().toISOString();
}

const DEMO_ORDERS = [
  {
    code: "PP-DEMO01",
    customerName: "Aarav Mehta",
    customerPhone: "98XXXXXXXX",
    pickupTime: "12:30 PM",
    paymentMethod: "counter",
    paymentStatus: "pending",
    status: "preparing",
    items: [
      { name: "Samurai Ramen", price: 360, quantity: 1 },
      { name: "Iced Latte", price: 160, quantity: 2 },
    ],
  },
  {
    code: "PP-DEMO02",
    customerName: "Sara Khan",
    customerPhone: "97XXXXXXXX",
    pickupTime: "1:00 PM",
    paymentMethod: "upi",
    paymentStatus: "paid_simulated",
    status: "new",
    items: [
      { name: "Basil Pesto", price: 440, quantity: 1 },
      { name: "Cheese Garlic Bread", price: 200, quantity: 1 },
    ],
  },
  {
    code: "PP-DEMO03",
    customerName: "Rohan Verma",
    customerPhone: "96XXXXXXXX",
    pickupTime: "11:15 AM",
    paymentMethod: "counter",
    paymentStatus: "pending",
    status: "done",
    items: [
      { name: "Pesto", price: 340, quantity: 1 },
      { name: "Virgin Mint Mojito", price: 150, quantity: 1 },
    ],
  },
] as const;

const DEMO_BOOKINGS = [
  {
    code: "BK-DEMO01",
    name: "Meera Joshi",
    phone: "98XXXXXXXX",
    time: "19:00",
    guests: 2,
    seating: "rooftop",
    status: "confirmed",
  },
  {
    code: "BK-DEMO02",
    name: "Kabir Singh",
    phone: "97XXXXXXXX",
    time: "20:00",
    guests: 4,
    seating: "indoor",
    status: "pending",
  },
  {
    code: "BK-DEMO03",
    name: "Ananya Rao",
    phone: "96XXXXXXXX",
    time: "18:30",
    guests: 2,
    seating: "window",
    status: "confirmed",
  },
] as const;

/** Runs D1 batch statements, chunked to stay well inside batch limits. */
export async function runBatch(db: Db, statements: unknown[]): Promise<void> {
  const size = 40;
  for (let i = 0; i < statements.length; i += size) {
    const chunk = statements.slice(i, i + size);
    if (chunk.length > 0) {
      await db.batch(chunk as unknown as Parameters<Db["batch"]>[0]);
    }
  }
}

async function batchInChunks(db: Db, statements: unknown[]) {
  await runBatch(db, statements);
}

async function seedMenuAndSettings(db: Db) {
  const statements: unknown[] = [];
  seedMenu.forEach((category, index) => {
    statements.push(
      db.insert(schema.categories).values({
        id: category.id,
        label: category.label,
        imageKey: category.imageKey,
        imageAlt: category.imageAlt,
        sortOrder: index,
      }),
    );
  });
  await batchInChunks(db, statements);

  const itemStatements: unknown[] = [];
  let sortOrder = 0;
  for (const category of seedMenu) {
    for (const item of category.items) {
      itemStatements.push(
        db.insert(schema.menuItems).values({
          categoryId: category.id,
          name: item.name,
          description: item.detail,
          price: item.price,
          groupLabel: item.group,
          isBestseller: item.bestseller ? 1 : 0,
          isSoldOut: 0,
          sortOrder: sortOrder++,
        }),
      );
    }
  }
  await batchInChunks(db, itemStatements);

  await runBatch(
    db,
    Object.entries(seedSettings).map(([key, value]) =>
      db.insert(schema.settings).values({ key, value }).onConflictDoNothing(),
    ),
  );
}

export async function seedDemoRows(db: Db) {
  const today = indoreToday();
  const now = nowIso();
  for (const demo of DEMO_ORDERS) {
    const total = demo.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const inserted = await db
      .insert(schema.orders)
      .values({
        code: demo.code,
        customerName: demo.customerName,
        customerPhone: demo.customerPhone,
        pickupTime: demo.pickupTime,
        paymentMethod: demo.paymentMethod,
        paymentStatus: demo.paymentStatus,
        status: demo.status,
        subtotal: total,
        total,
        note: "",
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: schema.orders.id });
    const orderId = inserted[0]?.id;
    if (orderId) {
      await runBatch(
        db,
        demo.items.map((item) =>
          db.insert(schema.orderItems).values({
            orderId,
            menuItemId: null,
            nameSnapshot: item.name,
            priceSnapshot: item.price,
            quantity: item.quantity,
          }),
        ),
      );
    }
  }
  await runBatch(
    db,
    DEMO_BOOKINGS.map((booking) =>
      db
        .insert(schema.bookings)
        .values({ ...booking, date: today, note: "", createdAt: now })
        .onConflictDoNothing(),
    ),
  );
}

/**
 * Makes a fresh database presentable: if the menu is empty, seed menu,
 * settings and demo rows. Safe to call on every read; it is one count query
 * once seeded.
 */
// Mirrors migrations/0001_init.sql. Running it on first read lets a
// freshly provisioned, empty D1 database (for example when Cloudflare
// creates the binding during a git-connected deploy) work without a
// separate migration step. Keep the two in sync.
const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, label TEXT NOT NULL, image_key TEXT NOT NULL, image_alt TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS menu_items (id INTEGER PRIMARY KEY AUTOINCREMENT, category_id TEXT NOT NULL REFERENCES categories(id), name TEXT NOT NULL, description TEXT, price INTEGER NOT NULL, group_label TEXT, is_bestseller INTEGER NOT NULL DEFAULT 0, is_sold_out INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id, sort_order)`,
  `CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, pickup_time TEXT NOT NULL, payment_method TEXT NOT NULL DEFAULT 'counter', payment_status TEXT NOT NULL DEFAULT 'pending', status TEXT NOT NULL DEFAULT 'new', subtotal INTEGER NOT NULL, total INTEGER NOT NULL, note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
  `CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, menu_item_id INTEGER, name_snapshot TEXT NOT NULL, price_snapshot INTEGER NOT NULL, quantity INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)`,
  `CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL, seating TEXT NOT NULL DEFAULT 'indoor', status TEXT NOT NULL DEFAULT 'pending', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date, time)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
];

let schemaReady = false;

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  const binding = getEnv().DB;
  await binding.batch(SCHEMA_STATEMENTS.map((sql) => binding.prepare(sql)));
  schemaReady = true;
}

export async function ensureSeeded(db: Db): Promise<void> {
  await ensureSchema();
  const rows = await db.select({ value: count() }).from(schema.categories);
  if ((rows[0]?.value ?? 0) > 0) return;
  await seedMenuAndSettings(db);
  await seedDemoRows(db);
}

/** Full nightly reset: restore menu and settings, clear and reseed demo rows. */
export async function resetDemoData(db: Db): Promise<void> {
  await runBatch(db, [
    db.delete(schema.orderItems),
    db.delete(schema.orders),
    db.delete(schema.bookings),
    db.delete(schema.menuItems),
    db.delete(schema.categories),
    db.delete(schema.settings),
  ]);
  await seedMenuAndSettings(db);
  await seedDemoRows(db);
}

export async function getSettingsMap(db: Db): Promise<Record<string, string>> {
  const rows = await db.select().from(schema.settings);
  const map: Record<string, string> = { ...seedSettings };
  for (const row of rows) map[row.key] = row.value;
  return map;
}

export function toPublicSettings(map: Record<string, string>): PublicSettings {
  return {
    announcement: map["announcement"] ?? "",
    hoursLabel: map["hours_label"] ?? "10 AM to 11 PM",
    cafeOpen: map["cafe_open"] !== "false",
    acceptingOrders: map["accepting_orders"] !== "false",
  };
}

export async function setSetting(db: Db, key: string, value: string): Promise<void> {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
}

export async function listCategories(db: Db) {
  return db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
}

export async function findCategory(db: Db, id: string) {
  const rows = await db.select().from(schema.categories).where(eq(schema.categories.id, id));
  return rows[0] ?? null;
}

/** Shared by the /api/demo/reset route. Returns an HTTP status code. */
export async function resetDemoWithSecret(secret: string | null): Promise<number> {
  const expected = getEnv().DEMO_RESET_SECRET;
  if (!expected) return 503;
  if (!secret || !safeEqual(secret, expected)) return 401;
  await resetDemoData(getDb());
  return 200;
}
