import { deleteCookie, getCookie, getRequest, setCookie } from "@tanstack/react-start/server";

import { safeEqual, signSession, verifySession, type SessionPayload } from "@/lib/session";

import { getEnv } from "./db.server";

const COOKIE_NAME = "pp_admin";
const SESSION_SECONDS = 12 * 60 * 60;

function sessionSecret(): string {
  return getEnv().SESSION_SECRET ?? "pesto-and-pine-dev-secret-change-me";
}

export function adminCredentials(): { user: string; password: string } {
  const env = getEnv();
  return {
    user: env.ADMIN_USER ?? "demo",
    password: env.ADMIN_PASSWORD ?? "pesto-demo",
  };
}

export async function loginAdmin(user: string, password: string): Promise<boolean> {
  const expected = adminCredentials();
  const ok = safeEqual(user, expected.user) && safeEqual(password, expected.password);
  if (!ok) return false;
  const token = await signSession(
    { user, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS },
    sessionSecret(),
  );
  const secure = getRequest().url.startsWith("https://");
  setCookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
    secure,
  });
  return true;
}

export function logoutAdmin(): void {
  deleteCookie(COOKIE_NAME, { path: "/" });
}

export async function currentAdmin(): Promise<SessionPayload | null> {
  return verifySession(getCookie(COOKIE_NAME), sessionSecret());
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await currentAdmin();
  if (!session) throw new Error("Please sign in to the demo admin first.");
  return session;
}
