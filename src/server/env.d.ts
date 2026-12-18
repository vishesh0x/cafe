interface Env {
  DB: D1Database;
  ADMIN_USER?: string;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  DEMO_RESET_SECRET?: string;
}
