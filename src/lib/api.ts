import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, unseal } from "./session";

const GATEWAY = process.env.GATEWAY_URL ?? "http://localhost:8080";

/** A failure the API explained: `code` is for programs, `message` is written for the customer. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; headers?: Record<string, string> };

/** For endpoints that work without a session (sign-in). */
export async function publicApi<T>(path: string, { method = "GET", body, headers: extra }: Options = {}): Promise<T> {
  const forwardedFor = (await headers()).get("x-forwarded-for");
  const started = Date.now();
  const response = await fetch(`${GATEWAY}/api/v1${path}`, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(forwardedFor && { "X-Forwarded-For": forwardedFor }), // sign-in is rate limited per client
      ...extra,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch((error) => {
    logCall(method, path, started, 0, null);
    throw error;
  });
  logCall(method, path, started, response.status, response.headers.get("x-correlation-id"));
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      problem?.code ?? "UNAVAILABLE",
      response.status === 429
        ? "Too many attempts. Wait a minute and try again."
        : (problem?.detail ?? "The bank's systems are not responding. Try again in a moment."),
      problem?.fields,
    );
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

/** Same format as the backend services. Never add bodies, query strings or tokens. */
function logCall(method: string, path: string, started: number, status: number, correlationId: string | null) {
  const api = `${method} /api/v1${path.split("?")[0]}`;
  const durationMs = Date.now() - started;
  const level = status === 0 || status >= 500 ? "ERROR" : status >= 400 ? "WARN" : "INFO";
  const result = status === 0 ? "no answer" : status;
  console.log(
    JSON.stringify({
      "@timestamp": new Date().toISOString(),
      log: { level, logger: "api.out" },
      service: { name: "web" },
      message: `calling api-gateway ${api} -> ${result} in ${durationMs} ms`,
      ...{ target: "api-gateway", api, status, durationMs, correlationId },
    }),
  );
}

/** Calls the gateway as the signed-in customer. */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const session = await unseal((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login");
  try {
    return await publicApi<T>(path, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${session.accessToken}` },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    throw error;
  }
}

export type Result<T> = { ok: true; data: T } | { ok: false; code: string; message: string; fields: Record<string, string> };

/** Server Actions return errors as values: thrown messages are hidden from the browser in production. */
export async function toResult<T>(work: Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await work };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, code: error.code, message: error.message, fields: error.fields };
    }
    if (error instanceof TypeError || (error instanceof DOMException && error.name === "TimeoutError")) {
      return {
        ok: false,
        code: "UNAVAILABLE",
        message: "We could not reach the bank's systems. Check Activity before you try again.",
        fields: {},
      };
    }
    throw error; // includes Next.js redirects
  }
}
