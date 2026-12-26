"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { JWK } from "jose";
import { publicApi, toResult, type Result } from "@/lib/api";
import { cookieOptions, seal, SESSION_COOKIE, toSession, unseal } from "@/lib/session";

export async function getEncryptionKey(): Promise<Result<JWK>> {
  return toResult(publicApi<JWK>("/auth/encryption-key"));
}

/** @param credential the password, already encrypted in the browser; this server cannot read it */
export async function startLogin(username: string, credential: string): Promise<Result<{ challengeId: string }>> {
  return toResult(publicApi("/auth/login", { method: "POST", body: { username, credential } }));
}

export async function completeLogin(challengeId: string, code: string): Promise<Result<never>> {
  const result = await toResult(
    publicApi<{ accessToken: string; refreshToken: string; expiresIn: number }>("/auth/mfa", {
      method: "POST",
      body: { challengeId, code },
    }),
  );
  if (!result.ok) return result;
  (await cookies()).set(SESSION_COOKIE, await seal(toSession(result.data)), cookieOptions);
  redirect("/");
}

export async function logout() {
  const store = await cookies();
  const session = await unseal(store.get(SESSION_COOKIE)?.value);
  if (session) {
    await toResult(publicApi("/auth/logout", { method: "POST", body: { refreshToken: session.refreshToken } }));
  }
  store.delete(SESSION_COOKIE);
  redirect("/login");
}
