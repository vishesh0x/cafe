import { describe, expect, it } from "vitest";

import { safeEqual, signSession, verifySession } from "@/lib/session";

describe("session signing", () => {
  it("round-trips a signed payload", async () => {
    const token = await signSession({ user: "demo", exp: 2_000_000_000 }, "test-secret");
    await expect(verifySession(token, "test-secret", 1_900_000_000)).resolves.toEqual({
      user: "demo",
      exp: 2_000_000_000,
    });
  });

  it("rejects tampered, expired and wrong-secret tokens", async () => {
    const token = await signSession({ user: "demo", exp: 2_000_000_000 }, "test-secret");
    const [body] = token.split(".");
    await expect(verifySession(`${body}.invalidsignature`, "test-secret")).resolves.toBeNull();
    await expect(verifySession(token, "other-secret")).resolves.toBeNull();
    await expect(verifySession(token, "test-secret", 2_000_000_001)).resolves.toBeNull();
    await expect(verifySession(undefined, "test-secret")).resolves.toBeNull();
    await expect(verifySession("not-a-token", "test-secret")).resolves.toBeNull();
  });

  it("compares secrets safely", () => {
    expect(safeEqual("pesto-demo", "pesto-demo")).toBe(true);
    expect(safeEqual("pesto-demo", "pesto-demx")).toBe(false);
    expect(safeEqual("short", "shorter")).toBe(false);
  });
});
