import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions, seal, SESSION_COOKIE, toSession, unseal, type Session } from "@/lib/session";

const GATEWAY = process.env.GATEWAY_URL ?? "http://localhost:8080";
const REFRESH_BEFORE_SECONDS = 30;

/** Runs before every page and Server Action: sets the CSP and keeps the session fresh. */
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);

  const current = await unseal(request.cookies.get(SESSION_COOKIE)?.value);
  const session = current && (await refreshIfNeeded(current));
  const refreshed = session && session !== current ? await seal(session) : null;

  if (!session && request.nextUrl.pathname !== "/login") {
    const response = NextResponse.redirect(new URL("/login", process.env.APP_ORIGIN ?? request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  // Server Components cannot set cookies, so hand them the new one through the request.
  if (refreshed) request.cookies.set(SESSION_COOKIE, refreshed);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers } });
  if (refreshed) response.cookies.set(SESSION_COOKIE, refreshed, cookieOptions);
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (cookieOptions.secure) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  return response;
}

/** Parallel requests may refresh with the same token; identity-service allows that for 10 seconds. */
async function refreshIfNeeded(session: Session): Promise<Session | null> {
  if (session.expiresAt - Date.now() / 1000 > REFRESH_BEFORE_SECONDS) return session;
  try {
    const response = await fetch(`${GATEWAY}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401) return null;
    return response.ok ? toSession(await response.json()) : session;
  } catch {
    return session; // the gateway is down: let the page show its error instead of signing the customer out
  }
}

function contentSecurityPolicy(nonce: string) {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    dev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg).*)"],
};
