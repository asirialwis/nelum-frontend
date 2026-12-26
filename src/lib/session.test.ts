import { beforeEach, describe, expect, it, vi } from "vitest";
import { seal, unseal } from "./session";

const session = { accessToken: "access", refreshToken: "refresh", expiresAt: 1 };

describe("session cookie", () => {
  beforeEach(() => vi.stubEnv("SESSION_SECRET", Buffer.alloc(32, 1).toString("base64")));

  it("round-trips and hides the tokens", async () => {
    const cookie = await seal(session);
    expect(cookie).not.toContain("refresh");
    expect(await unseal(cookie)).toMatchObject(session);
  });

  it("rejects tampering and other keys", async () => {
    const cookie = await seal(session);
    expect(await unseal(cookie.slice(0, -4) + "AAAA")).toBeNull();
    vi.stubEnv("SESSION_SECRET", Buffer.alloc(32, 2).toString("base64"));
    expect(await unseal(cookie)).toBeNull();
  });

  it("refuses to run with a weak secret", async () => {
    vi.stubEnv("SESSION_SECRET", "short");
    await expect(seal(session)).rejects.toThrow("SESSION_SECRET");
  });
});
